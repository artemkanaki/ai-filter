import OpenAI from 'openai';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';

import { NER_PROMPT_V2, MODEL_NAME, SEARCH_SKILLS } from './constants';
import { SkillDb } from '../skill-db';
import * as schema from '../../../schemas/llm-output.json';

const validator = new Ajv();
addFormats(validator);

type ChatMessage = OpenAI.Chat.Completions.ChatCompletionMessageParam;
type FunctionToolCall = OpenAI.Chat.Completions.ChatCompletionMessageFunctionToolCall.Function;

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface IContextDictionaries {
  departments: string[];
  roles: string[];
  seniority: string[];
}

export interface ILlmAdapterProps {
  dictionaries: IContextDictionaries;
}

export class FilterChatAdapter {
  private readonly dictionaries: IContextDictionaries;
  private context: ChatMessage[];

  private readonly skillDb: SkillDb;

  constructor(props: ILlmAdapterProps) {
    this.context = [];
    this.dictionaries = props.dictionaries;

    this.skillDb = new SkillDb();
  }

  public async call(message: string) {
    if (this.context.length === 0) {
      this.initializeContext(message);
    } else {
      this.context.push({
        role: 'user',
        content: [
          { type: 'text', text: message },
        ],
      });
    }

    while (true) {
      try {
        const response = await client.chat.completions.create({
          model: MODEL_NAME,
          messages: this.context,
          temperature: 0,
          response_format: {
            type: 'json_schema',
            json_schema: {
              schema,
              name: 'personel_filter',
              strict: false,
            },
          },
          tools: [
            SEARCH_SKILLS,
          ],
        });

        const message = response.choices[0]?.message;

        this.context.push(message);

        if (message?.tool_calls?.length) {
          for (const call of message.tool_calls) {
            if (call.type === 'function') {
              const toolResponse = await this.resolveFunction(call.function);

              this.context.push({
                role: 'tool',
                tool_call_id: call.id,
                content: toolResponse,
              });
            }
          }

          continue;
        }

        const filter = response.choices[0]?.message?.content ?? '{}';

        // guardrail: validate output
        let parsedFilter: any;
        try {
          parsedFilter = JSON.parse(filter);
        } catch (err) {
          console.warn('WARN: output is not valid JSON', err);

          this.context.push({
            role: 'developer',
            content: [
              { type: 'text', text: 'The output you provided is not valid JSON. Please correct it.' },
              { type: 'text', text: 'Please provide only the corrected output without any additional explanations or comments.' },
            ]
          });
          continue;
        }

        const isValid = validator.validate(schema, parsedFilter);
        if (!isValid) {
          console.warn('WARN: output validation failed', validator.errors);

          this.context.push({
            role: 'developer',
            content: [
              { type: 'text', text: `The output you provided is not valid according to the schema. Please correct it. Validation errors: ${ validator.errors?.map(e => `${ e.instancePath } ${ e.message }`).join('; ') }`, },
              { type: 'text', text: 'SCHEMA:' },
              { type: 'text', text: JSON.stringify(schema), },
              { type: 'text', text: 'Please provide only the corrected output without any additional explanations or comments.', },
            ]
          });
          continue;
        }

        return filter;
      } catch (error) {
        console.error('Error calling OpenAI API:', error);

        throw error;
      }
    }
  }

  public reset() {
    this.context = [];
  }

  private initializeContext(userMessage: string) {
    this.context.push({
      role: 'system',
      content: NER_PROMPT_V2,
    }, {
      role: 'user',
      content: [
        { type: 'text', text: 'DICTIONARIES (for context):' },
        {
          type: 'text',
          text: `Departments: ${ this.dictionaries.departments.join(', ') }`,
        },
        { type: 'text', text: `Tags: ${ this.dictionaries.roles.join(', ') }` },
        { type: 'text', text: `Seniority: ${ this.dictionaries.seniority.join(', ') }` },
        { type: 'text', text: 'FILTER REQUEST (natural language):' },
        { type: 'text', text: userMessage },
      ],
    });
  }

  private async resolveFunction(func: FunctionToolCall): Promise<string> {
    switch (func.name) {
      case SEARCH_SKILLS.function.name:
        console.log(`DEBUG: calling ${SEARCH_SKILLS.function.name}`, func.arguments);
        const args = JSON.parse(func.arguments);
        const query = String(args.query || '').trim();

        if (query) {
          const skills = await this.skillDb.querySkills(query);

          console.log(`DEBUG: ${SEARCH_SKILLS.function.name} found ${skills.length} matches: ${skills.join(', ')}`);

          return JSON.stringify({ skills });
        } else {
          // track how often this happens and plan a solution based on the findings
          console.warn(`WARN: ${SEARCH_SKILLS.function.name} called without a query`);

          return '[]';
        }
      default:
        // track how often this happens and plan a solution based on the findings
        console.warn(`WARN: unknown function call: ${func.name}`);

        return '[]';
    }
  }
}
