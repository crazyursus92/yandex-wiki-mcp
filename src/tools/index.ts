import type { WikiClient } from '../wiki-client/index.js';
import type { ToolDefinition } from './types.js';
import { createPageTools } from './pages.js';
import { createGridTools } from './grids.js';

export function createAllTools(client: WikiClient): ToolDefinition[] {
  return [...createPageTools(client), ...createGridTools(client)];
}

export type { ToolDefinition, ToolResult } from './types.js';
