import { resolve } from 'path';

export const EMBEDDING_DIM = 1536; // OpenAI text-embedding-3-small
export const HNSW_M = 16;
export const HNSW_EF_CONSTRUCTION = 200;
export const HNSW_QUERY_EF = 128;
export const INDEX_DIR = resolve(process.cwd(), './indexes/');
