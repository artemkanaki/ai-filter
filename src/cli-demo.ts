import 'dotenv/config';

import { FilterChatAdapter } from './adapters';
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import sift from 'sift';

import * as catalog from '../data/catalog.json';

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

const DEPARTMENTS = new Set<string>();
const ROLES = new Set<string>();
const SENIORITY = new Set<string>();

for (const person of catalog as IPerson[]) {
  DEPARTMENTS.add(person.department.toLowerCase());
  ROLES.add(person.role.toLowerCase());
  SENIORITY.add(person.seniority.toLowerCase());
}

function formatPerson(p: IPerson): string {
  return [
    `name: ${p.firstName} ${p.lastName}`,
    `title: ${p.title}`,
    `department: ${p.department}`,
    `role: ${p.role}`,
    `seniority: ${p.seniority}`,
    `salary: $${p.salary}`,
    `skills: ${p.skills.join(', ')}`,
    `hire year: ${p.hireYear}`,
  ].join('\n');
}

function printPerson(p: IPerson): void {
  console.log('\n----------------\n');
  console.log(formatPerson(p));
}

function printInstructions(pageSize: number): void {
  console.log(`\nType Enter to see next ${pageSize} results, "filter" to see current filter or type a new query to search again.`);
}

async function run() {
  const rl = createInterface({ input, output, prompt: "> " });

  console.log("Search chat started. Type your filter message and press Enter.");
  console.log("Type /exit to quit.\n");
  rl.prompt();

  rl.on("SIGINT", () => {
    console.log("\nExiting...");
    rl.close();
    process.exit(0);
  });

  const llm = new FilterChatAdapter({
    dictionaries: {
      departments: Array.from(DEPARTMENTS),
      roles: Array.from(ROLES),
      seniority: Array.from(SENIORITY),
    }
  });

  let searchResults: IPerson[] = [];
  let currentResultsPage = 0;
  let filter: any = null;
  let pageSize = 2;

  const printResultsPage = (pageSize = 5) => {
    const start = currentResultsPage * pageSize;
    const end = start + pageSize;
    const pageResults = searchResults.slice(start, end);

    if (pageResults.length === 0) {
      console.log("\nNo more results.\n");
      return;
    }

    for (const person of pageResults) {
      printPerson(person);
    }

    currentResultsPage += 1;
  }

  for await (const line of rl) {
    const text = line.trim();
    if (!text) {
      printResultsPage(pageSize);
      printInstructions(pageSize);
      rl.prompt();
      continue;
    }

    if (text.toLowerCase() === "filter") {
      if (filter) {
        console.log(`\nCurrent filter:\n${JSON.stringify(filter, null, 4)}\n`);
      }
      printInstructions(pageSize);
      rl.prompt();
      continue;
    }

    if (text === "/exit") {
      rl.close();
      break;
    }

    try {
      const output = await llm.call(text);

      filter = JSON.parse(output);

      searchResults = catalog.filter(sift(filter));
      currentResultsPage = 0;

      console.log(`\nFound ${searchResults.length} results. Showing first ${pageSize}:`);
      printResultsPage(pageSize);
      printInstructions(pageSize);

      // const cliOutput = results.slice(0, 10).map(formatPerson).join('\n----------------\n');
      //
      // console.log(`\nFound ${results}:\n${cliOutput}\n`);
    } catch (err: any) {
      console.error("Error:", err?.message || err);
    }

    rl.prompt();
  }
}

run();

