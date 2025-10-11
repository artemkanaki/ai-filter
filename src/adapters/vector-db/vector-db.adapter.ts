import { HierarchicalNSW } from 'hnswlib-node';
import OpenAI from 'openai';
import { resolve } from 'path';

import { EMBEDDING_DIM, HNSW_EF_CONSTRUCTION, HNSW_M, HNSW_QUERY_EF, INDEX_DIR } from './constants';

export interface IDocument {
  id: number;
  text: string;
}

export interface IMatch<T extends IDocument> {
  id: number;
  distance: number;
  doc: T;
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export class VectorDbAdapter<T extends IDocument> {
  private index?: HierarchicalNSW;
  private idToDoc?: Map<number, T>;
  private initializationPromise?: Promise<void>;

  constructor(docs: T[], indexName: string) {
    this.initializationPromise = this.initialize(docs, indexName)
  }

  protected async search(
    query: string,
    k: number = 5
  ) {
    if (!this.index || !this.idToDoc) {
      await this.initializationPromise;
    }

    if (!this.index || !this.idToDoc) {
      // should not happen
      throw new Error('Index not initialized');
    }

    // Embed the query
    const [qVec] = await this.embedTexts([query]);

    // Find nearest neighbors
    const { neighbors, distances } = this.index.searchKnn(qVec, k);

    // neighbors are doc ids (labels)
    const ids = neighbors.slice(0, k);

    const matches: IMatch<T>[] = [];

    for (const id of ids) {
      const doc = this.idToDoc.get(id);
      if (doc) {
        matches.push({ id, distance: distances[ids.indexOf(id)], doc });
      }
    }

    return matches;
  }

  private async initialize(docs: T[], indexName: string) {
    try {
      this.index = await this.loadIndex(indexName);
      this.idToDoc = new Map<number, T>(docs.map(d => [d.id, d]));
    } catch (e) {
      console.log('Index not found, building a new one...');
      this.index = await this.buildIndex(docs);
      this.idToDoc = new Map<number, T>(docs.map(d => [d.id, d]));
      await this.saveIndex(this.index, indexName);
      console.log('Index built and saved.');
    }
  }

  private saveIndex(index: HierarchicalNSW, indexName: string) {
    return index.writeIndex(resolve(INDEX_DIR, `${ indexName }.bin`));
  }

  private async loadIndex(indexName: string) {
    const index = new HierarchicalNSW('cosine', EMBEDDING_DIM);
    await index.readIndex(resolve(INDEX_DIR, `${ indexName }.bin`));
    index.setEf(HNSW_QUERY_EF);

    return index;
  }

  private async buildIndex(docs: T[]) {
    // 1) Compute embeddings for all docs
    const embeddings = await this.embedTexts(docs.map(d => d.text));
    if (embeddings.length !== docs.length) {
      throw new Error('Embeddings length mismatch');
    }

    // 2) Create & init HNSW index (cosine space)
    const index = new HierarchicalNSW('cosine', EMBEDDING_DIM);
    index.initIndex(docs.length, HNSW_M, HNSW_EF_CONSTRUCTION, 42);

    // 3) Add points (use doc ids as labels)
    for (let i = 0; i < docs.length; i++) {
      index.addPoint(embeddings[i], docs[i].id);
    }

    // 4) Tune query recall/speed
    index.setEf(HNSW_QUERY_EF);

    return index;
  }

  private async embedTexts(texts: string[]): Promise<number[][]> {
    // Batches are recommended for speed & cost control
    const res = await openai.embeddings.create({
      model: 'text-embedding-3-small',
      input: texts
    });

    return res.data.map(d => d.embedding as number[]);
  }
}
