# AI Catalog Filtering Demo

This repository demonstrates an AI-powered system for filtering personnel data using **natural language text queries**.
Instead of manually selecting filters, users can simply describe the type of professional they are looking for, and the model will return matching results automatically.

---

## Key Concepts

This demo combines several modern AI and software architecture concepts:

* **Named Entity Recognition (NER)** - Extracts key entities (like skills, roles, or departments) from free text.
  In this demo, NER is implemented using **OpenAI GPT-4.1-mini**, but lighter ML models could be used in production.

* **Prompt Engineering** - Carefully designed prompts guide the model to produce structured and relevant outputs.

* **Retrieval-Augmented Generation (RAG)** - The system retrieves relevant information from an internal database and combines it with model reasoning for accurate filtering.

* **Agents** - The model autonomously decides when to call additional functions or tools to gather more information before generating a final answer.

* **Tooling** - Functions accessible to the agent that provide extra data or perform specific actions.

* **Vector Database** - Stores text embeddings and supports similarity search.
  In this demo, an in-memory vector store is used, but production systems would typically use services like **Pinecone**, **Weaviate**, or **Qdrant**.

---

## Setup

Add .env file with your OpenAI API key:

```env
OPENAI_API_KEY=your_openai_api_key
```

Install dependencies:

```bash
npm install
# or
yarn
```

Generate a synthetic catalog:

```bash
npm run catalog:generate
# or
yarn catalog:generate
```

By default, this generates **1,000 records**, but you can customize the size using the `--size` flag:

```bash
npm run catalog:generate -- --size=100000
# or
yarn catalog:generate --size=100000
```

## Run the demo

Start the demo:

```bash
npm run agent:demo
# or
yarn agent:demo
```

You can then enter free-form text queries to filter the catalog.

Script example #1:
- Find senior backend developers with Node.js and Google Cloud experience
- Actually, also include DevOps roles
- Must be hired after 2020 with a salary above 100000

Script example #2:
- backend dev with mysql or postgres skills
- add optional kafka skill
- narrow down to those who has kafka and postgres skill

---

## Catalog Structure

Each record in the generated catalog follows this structure:

| Field        | Description                                                                 |
| ------------ | --------------------------------------------------------------------------- |
| `id`         | Unique identifier                                                           |
| `firstName`  | First name                                                                  |
| `lastName`   | Last name                                                                   |
| `email`      | Contact email                                                               |
| `phone`      | Contact phone number                                                        |
| `title`      | Full job title (e.g., *Middle QA (exp 26+) at Research and Development*)    |
| `department` | Department name (e.g., *Research and Development*)                          |
| `role`       | General professional role (e.g., *QA*, *Fullstack*, *DevOps*)               |
| `seniority`  | Seniority level (e.g., *Junior*, *Senior*, *Lead*)                          |
| `hireYear`   | Year of hiring                                                              |
| `salary`     | Annual salary in USD                                                        |
| `skills`     | Array of relevant skills (e.g., `["javascript", "nodejs", "react", "aws"]`) |

### Dictionaries

**Role:**

* backend
* frontend
* fullstack
* ios
* android
* devops
* qa
* product manager
* project manager
* scrum master
* mobile lead
* web lead

**Department:**

* ai development
* research and development
* applications
* customer support

**Seniority:**

* junior
* middle
* senior
* lead
* principal

**Skills:**

* Profession-specific lists of skills (e.g., JavaScript frameworks, AWS, Kubernetes, etc.).
  These are too extensive to include here. The demo retrieves them dynamically using **Agent tool calls**, **RAG**, and **vector search**.
  You can explore the complete datasets in the `data/` directory.

---

Here’s the refined **Demo Flow** section reflecting your actual pipeline and keeping the professional tone consistent with the rest of the README:

---

## ⚡ Demo Flow

Here’s how the system processes a user query step by step:

1. **User Input**
   The user provides a free-form text query describing the type of professional they are looking for.
   Example:

   > “Looking for senior backend developers with Node.js and AWS experience.”

2. **Entity Extraction (NER Phase)**
   The LLM analyzes the text and extracts structured entities such as role, seniority, and key skills.

3. **Agent Reasoning & Tool Calls (RAG Phase)**
   The agent decides whether it needs additional data and may invoke **fetch extraction** tools that work with the vector database to retrieve related skills, roles, or similar entities.

4. **Filter Generation**
   The model returns a **strict schema-based filter** describing the search criteria.
   Example:

   ```json
   {
     "role": { "$eq": "backend" },
     "seniority": { "$eq": "senior" },
     "skills": { "$all": ["nodejs", "aws"] }
   }
   ```

5. **Schema Validation (Guardrails)**
   The generated filter is validated against a predefined JSON schema to ensure correctness and completeness.

6. **Refinement Loop (optional)**
   If validation fails, a developer-oriented message is sent back to the model containing the validation errors.
   The model then refines its output to fix the issues and resubmits the corrected filter.

7. **Database Search**
   Once the filter passes validation, it’s used by the backend to query the personnel catalog and return matching results.

![seq-diagram.png](docs/seq-diagram.png)

---

## Notes

* The demo is intentionally lightweight and runs entirely locally.
* For production use, consider:

  * Replacing the in-memory store with a persistent vector database
  * Introducing a more deterministic NER layer
  * Implementing caching and rate-limiting for model calls
  * Using structured prompts and schema-validated outputs for stability
