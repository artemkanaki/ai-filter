import { ChatCompletionFunctionTool } from 'openai/src/resources/chat/completions/completions';

export const SEARCH_SKILLS: ChatCompletionFunctionTool = {
  type: 'function',
  function: {
    name: 'searchSkills',
    description: 'Fetch the most relevant attributes for a given item category.',
    parameters: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Raw skills mention(s) from user text; include synonyms/aliases separated by commas'
        }
      },
      required: ['query']
    },
  }
};
