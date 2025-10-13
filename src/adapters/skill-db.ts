import { IDocument, VectorDbAdapter } from './vector-db';

import * as backend from '../../data/backend-skills.json';
import * as frontend from '../../data/frontend-skills.json';
import * as android from '../../data/android-skills.json';
import * as ios from '../../data/ios-skills.json';
import * as devops from '../../data/devops-skills.json';
import * as qa from '../../data/qa-skills.json';
import * as pm from '../../data/product-manager-skills.json';

export interface ISkill extends IDocument {
  name: string;
  normalizedName: string;
}

const SKILLS_DATASETS: ISkill[] = [
  ...backend,
  ...frontend,
  ...android,
  ...ios,
  ...devops,
  ...qa,
  ...pm,
].map(((item, index) => ({
  id: index + 1,
  name: item.name,
  normalizedName: item.normalizedName,
  text: item.text,
})));

const SKILL_INDEX_NAME = 'skills';

export class SkillDb extends VectorDbAdapter<ISkill> {
  constructor() {
    super(SKILLS_DATASETS, SKILL_INDEX_NAME);
  }

  public async querySkills(query: string, k: number = 5): Promise<string[]> {
    const matches = await this.search(query, k);

    return matches.map(match => match.doc.normalizedName);
  }
}
