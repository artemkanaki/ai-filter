import { IDocument, VectorDbAdapter } from './vector-db';

import * as skillsData from '../../data/skills.json';

export interface ISkill extends IDocument {
  id: number;
  skill: string;
  category: string;
  tags: string[];
  text: string;
}

const SKILL_INDEX_NAME = 'skills';

export class SkillDb extends VectorDbAdapter<ISkill> {
  constructor() {
    super(skillsData as ISkill[], SKILL_INDEX_NAME);
  }

  public async querySkills(query: string, k: number = 5): Promise<ISkill[]> {
    const matches = await this.search(query, k);

    return matches.map(match => match.doc);
  }
}
