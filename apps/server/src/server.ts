import 'dotenv/config';
import * as express from 'express';
import * as cors from 'cors';
import sift from 'sift';

import * as catalog from '../data/catalog.json';
import { FilterChatAdapter } from './adapters';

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

const CATALOG = catalog as unknown as IPerson[];

const DEPARTMENTS = new Set<string>();
const ROLES = new Set<string>();
const SENIORITY = new Set<string>();

for (const person of CATALOG) {
  DEPARTMENTS.add(person.department.toLowerCase());
  ROLES.add(person.role.toLowerCase());
  SENIORITY.add(person.seniority.toLowerCase());
}

const llm = new FilterChatAdapter({
  dictionaries: {
    departments: Array.from(DEPARTMENTS),
    roles: Array.from(ROLES),
    seniority: Array.from(SENIORITY),
  }
});

const app = express();
app.use(cors());

const PORT = process.env.PORT || 3000;

app.get('/search', async (req, res) => {
  const { query, reset } = req.query;
  if (!query) {
    res.status(400).send('Query parameter is required');
    return;
  }
  if (typeof query !== 'string') {
    res.status(400).send('Query parameter must be a string');
    return;
  }

  if (reset === 'true') {
    llm.reset();
  }

  const output = await llm.call(query);

  const filter = JSON.parse(output);

  const searchResults = CATALOG.filter(sift(filter));

  res.send({
    filter,
    results: searchResults.slice(0, 50),
    totalResultsCount: searchResults.length,
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
