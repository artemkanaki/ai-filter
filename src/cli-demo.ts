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

async function run() {
  const rl = createInterface({ input, output, prompt: "> " });

  console.log("Chat started. Type your message and press Enter.");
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

  for await (const line of rl) {
    const text = line.trim();
    if (!text) {
      rl.prompt();
      continue;
    }

    if (text === "/exit") {
      rl.close();
      break;
    }

    try {
      const output = await llm.call(text);

      const filter = JSON.parse(output);
      const results = catalog.filter(sift(filter));

      console.log(`\nResult:\n${JSON.stringify(results, null, 4)}\n`);
    } catch (err: any) {
      console.error("Error:", err?.message || err);
    }

    rl.prompt();
  }
}

run();

