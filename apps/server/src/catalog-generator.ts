import { faker } from '@faker-js/faker';
import { writeFileSync } from 'fs';

import * as backend from '../data/backend-skills.json';
import * as frontend from '../data/frontend-skills.json';
import * as devops from '../data/devops-skills.json';
import * as ios from '../data/ios-skills.json';
import * as android from '../data/android-skills.json';
import * as qa from '../data/qa-skills.json';
import * as pm from '../data/product-manager-skills.json';

interface IPerson {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  title: string;
  department: string;
  role: string;
  seniority: string;
  hireYear: number;
  salary: number;
  skills: string[];
}

const sizeFlagIndex = process.argv.indexOf('--size');
const catalogSize = sizeFlagIndex !== -1 && process.argv[sizeFlagIndex + 1] ? parseInt(process.argv[sizeFlagIndex + 1], 10) : 1000;

console.log(`Generating catalog with ${ catalogSize } entries...`);

const SKILLS_BY_ROLE = {
  backend: [ ...backend, ...devops ].map(s => s.normalizedName),
  frontend: frontend.map(s => s.normalizedName),
  fullstack: [ ...backend, ...frontend ].map(s => s.normalizedName),
  ios: ios.map(s => s.normalizedName),
  android: android.map(s => s.normalizedName),
  devops: devops.map(s => s.normalizedName),
  qa: qa.map(s => s.normalizedName),
  'product manager': pm.map(s => s.normalizedName),
  'project manager': pm.map(s => s.normalizedName),
  'scrum master': pm.map(s => s.normalizedName),
  'mobile lead': [ ...ios, ...android ].map(s => s.normalizedName),
  'web lead': [ ...backend, ...frontend, ...devops ].map(s => s.normalizedName),
};

const ROLES = Object.keys(SKILLS_BY_ROLE);

function capitalizeFirstLetter(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function capitalizeAllWords(str: string) {
  return str.split(' ').map(word => capitalizeFirstLetter(word)).join(' ');
}

function generatePerson(): IPerson {
  const seniority = faker.helpers.arrayElement(['junior', 'middle', 'senior', 'lead', 'principal']);
  const role = faker.helpers.arrayElement(ROLES);
  const hireYear = faker.date.past({ years: 15 }).getFullYear();
  const experienceYears = new Date().getFullYear() - hireYear + faker.number.int({ min: 0, max: 15 });
  const department = faker.helpers.arrayElement(['ai development', 'research and development', 'applications', 'customer support']);

  const title = `${ capitalizeFirstLetter(seniority) } ${ capitalizeFirstLetter(role) } (exp ${ experienceYears }+) at ${ capitalizeAllWords(department) }`;

  return {
    id: faker.string.uuid(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    phone: faker.phone.number({ style: 'international' }),
    title,
    department,
    role,
    seniority,
    hireYear,
    salary: faker.number.int({
      min: 30000,
      max: 240000,
    }),
    skills: faker.helpers.arrayElements(SKILLS_BY_ROLE[role], faker.number.int({ min: 3, max: 15 })),
  };
}

function generateCatalog(catalogSize: number) {
  const catalog: IPerson[] = [];
  for (let i = 0; i < catalogSize; i++) {
    catalog.push(generatePerson());
  }

  return catalog;
}

const catalog = generateCatalog(catalogSize);
writeFileSync('data/catalog.json', JSON.stringify(catalog, null, 2));

