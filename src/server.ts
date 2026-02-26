import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { WikiClient } from './wiki-client/index.js';
import { createAllTools } from './tools/index.js';

function getClient(): WikiClient {
  const token = process.env.YANDEX_WIKI_TOKEN?.trim();
  const iamToken = process.env.YANDEX_WIKI_IAM_TOKEN?.trim();
  const orgId = process.env.YANDEX_WIKI_ORG_ID?.trim();
  const cloudOrgId = process.env.YANDEX_WIKI_CLOUD_ORG_ID?.trim();
  const baseUrl = process.env.YANDEX_WIKI_BASE_URL?.trim();

  if ((!token || token === '') && (!iamToken || iamToken === '')) {
    throw new Error('Either YANDEX_WIKI_TOKEN or YANDEX_WIKI_IAM_TOKEN must be provided');
  }

  if ((!orgId || orgId === '') && (!cloudOrgId || cloudOrgId === '')) {
    throw new Error('Either YANDEX_WIKI_ORG_ID or YANDEX_WIKI_CLOUD_ORG_ID must be provided');
  }

  return new WikiClient({
    token: token || '',
    iamToken,
    orgId,
    cloudOrgId,
    baseUrl,
  });
}

const client = getClient();
const tools = createAllTools(client);

const server = new Server(
  {
    name: 'yandex-wiki-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  },
);

const toolSchemas = new Map<string, any>();
for (const tool of tools) {
  toolSchemas.set(tool.name, z.toJSONSchema(tool.schema));
}

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: tools.map((tool) => ({
    name: tool.name,
    description: tool.description,
    inputSchema: toolSchemas.get(tool.name),
  })),
}));

server.setRequestHandler(CallToolRequestSchema, async (request): Promise<any> => {
  const tool = tools.find((t) => t.name === request.params.name);
  if (!tool) {
    return {
      content: [{ type: 'text', text: `Unknown tool: ${request.params.name}` }],
      isError: true,
    };
  }

  try {
    const args = tool.schema.parse(request.params.arguments);
    return await tool.execute(args);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return {
        content: [{ type: 'text', text: `Invalid arguments: ${JSON.stringify(err.issues)}` }],
        isError: true,
      };
    }
    return {
      content: [{ type: 'text', text: `Error: ${err instanceof Error ? err.message : String(err)}` }],
      isError: true,
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
