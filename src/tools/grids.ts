import { z } from 'zod';
import type { WikiClient } from '../wiki-client/index.js';
import type { ToolDefinition } from './types.js';
import { wrapExecute } from './types.js';

const columnTypeEnum = z.enum(['string', 'number', 'date', 'select', 'staff', 'checkbox', 'ticket', 'ticket_field']);

const newColumnSchema = z.object({
  title: z.string().min(1).max(255).describe('Column display name'),
  type: columnTypeEnum.describe('Column data type'),
  slug: z.string().describe('Column identifier (used in filters and API)'),
  required: z.boolean().describe('Whether the column is required'),
  width: z.number().optional().describe('Column width'),
  width_units: z.enum(['%', 'px']).optional().describe('Width measurement unit'),
  color: z.string().optional().describe('Column header color (blue, yellow, pink, red, green, mint, grey, orange, magenta, purple, copper, ocean)'),
  pinned: z.enum(['left', 'right']).optional().describe('Pin column to left or right'),
  description: z.string().max(1024).optional().describe('Column description'),
  format: z.enum(['yfm', 'wom', 'plain']).optional().describe('Text format for string columns'),
  multiple: z.boolean().optional().describe('Allow multiple values (select/staff types)'),
  mark_rows: z.boolean().optional().describe('Mark row as completed when checked (checkbox only)'),
  select_options: z.array(z.string()).optional().describe('Options for select type columns'),
  ticket_field: z.string().optional().describe('Tracker field reference (ticket_field type)'),
});

export function createGridTools(client: WikiClient): ToolDefinition[] {
  return [
    {
      name: 'grid_create',
      description: 'Create a new dynamic table (grid) in Yandex Wiki. Requires a parent page (by ID or slug) and a title.',
      schema: z.object({
        title: z.string().min(1).max(255).describe('Table title'),
        page_id: z.number().optional().describe('Parent page ID (provide either page_id or page_slug)'),
        page_slug: z.string().optional().describe('Parent page slug (provide either page_id or page_slug)'),
      }),
      execute: wrapExecute(async (args) => {
        const page: any = {};
        if (args.page_id !== undefined) page.id = args.page_id;
        if (args.page_slug) page.slug = args.page_slug;
        return client.grids.create({ page, title: args.title });
      }),
    },
    {
      name: 'grid_get',
      description:
        'Get a dynamic table (grid) from Yandex Wiki by its UUID. Supports filtering rows, selecting specific columns/rows, and sorting.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier'),
        fields: z.string().optional().describe('Additional fields: attributes, user_permissions'),
        filter: z.string().optional().describe('Row filter expression, e.g. "[slug] ~ wiki AND [slug2]<32"'),
        only_cols: z.string().optional().describe('Return only these columns (comma-separated slugs)'),
        only_rows: z.string().optional().describe('Return only these rows (comma-separated IDs)'),
        revision: z.number().optional().describe('Load specific table revision'),
        sort: z.string().optional().describe('Sort expression, e.g. "slug, -slug2" (prefix "-" for desc)'),
      }),
      execute: wrapExecute(async (args) => {
        const { grid_id, ...options } = args;
        return client.grids.get(grid_id, options);
      }),
    },
    {
      name: 'grid_update',
      description: 'Update a dynamic table title and/or default sorting. Requires the current revision for conflict detection.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier'),
        revision: z.string().describe('Current grid revision (for conflict detection)'),
        title: z.string().min(1).max(255).describe('New table title'),
        default_sort: z.array(z.record(z.string(), z.enum(['asc', 'desc']))).optional().describe('Default sort configuration'),
      }),
      execute: wrapExecute(async (args) => {
        const { grid_id, ...params } = args;
        return client.grids.update(grid_id, params);
      }),
    },
    {
      name: 'grid_delete',
      description: 'Delete a dynamic table (grid) from Yandex Wiki.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier to delete'),
      }),
      execute: wrapExecute(async (args) => {
        await client.grids.delete(args.grid_id);
        return { success: true, message: 'Grid deleted' };
      }),
    },
    {
      name: 'grid_add_rows',
      description:
        'Add rows to a dynamic table. Each row is an object mapping column slugs to values. Can specify position or insert after a specific row.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier'),
        rows: z
          .array(z.record(z.string(), z.any()))
          .min(1)
          .describe('Array of row objects, each mapping column slugs to values'),
        revision: z.string().optional().describe('Current grid revision'),
        position: z.number().optional().describe('Position index to insert rows at'),
        after_row_id: z.string().optional().describe('Insert rows after this row ID'),
      }),
      execute: wrapExecute(async (args) => {
        const { grid_id, ...params } = args;
        return client.grids.addRows(grid_id, params);
      }),
    },
    {
      name: 'grid_remove_rows',
      description: 'Remove rows from a dynamic table by their IDs.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier'),
        row_ids: z.array(z.string()).min(1).describe('Array of row IDs to remove'),
        revision: z.string().optional().describe('Current grid revision'),
      }),
      execute: wrapExecute(async (args) => {
        const { grid_id, ...params } = args;
        return client.grids.removeRows(grid_id, params);
      }),
    },
    {
      name: 'grid_add_columns',
      description: 'Add columns to a dynamic table. Requires column definitions and the current grid revision.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier'),
        columns: z.array(newColumnSchema).min(1).describe('Array of column definitions to add'),
        revision: z.string().describe('Current grid revision (for conflict detection)'),
        position: z.number().optional().describe('Position index to insert columns at'),
      }),
      execute: wrapExecute(async (args) => {
        const { grid_id, ...params } = args;
        return client.grids.addColumns(grid_id, params);
      }),
    },
    {
      name: 'grid_remove_columns',
      description: 'Remove columns from a dynamic table by their slugs.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier'),
        column_slugs: z.array(z.string()).min(1).describe('Array of column slugs to remove'),
        revision: z.string().optional().describe('Current grid revision'),
      }),
      execute: wrapExecute(async (args) => {
        const { grid_id, ...params } = args;
        return client.grids.removeColumns(grid_id, params);
      }),
    },
    {
      name: 'grid_update_cells',
      description: 'Update cell values in a dynamic table. Each cell is identified by row_id and column_slug.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier'),
        cells: z
          .array(
            z.object({
              row_id: z.number().describe('Row identifier'),
              column_slug: z.string().describe('Column slug'),
              value: z.any().optional().describe('New cell value (type depends on column type)'),
            }),
          )
          .min(1)
          .describe('Array of cells to update'),
        revision: z.string().optional().describe('Current grid revision'),
      }),
      execute: wrapExecute(async (args) => {
        const { grid_id, ...params } = args;
        return client.grids.updateCells(grid_id, params);
      }),
    },
    {
      name: 'grid_move_rows',
      description: 'Move a row (or multiple consecutive rows) to a new position in a dynamic table.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier'),
        row_id: z.string().describe('ID of the row to move'),
        after_row_id: z.string().optional().describe('Place after this row ID'),
        position: z.number().optional().describe('Target position index'),
        revision: z.string().optional().describe('Current grid revision'),
        rows_count: z.number().optional().describe('Number of consecutive rows to move'),
      }),
      execute: wrapExecute(async (args) => {
        const { grid_id, ...params } = args;
        return client.grids.moveRows(grid_id, params);
      }),
    },
    {
      name: 'grid_move_columns',
      description: 'Move a column to a new position in a dynamic table.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier'),
        column_slug: z.string().describe('Slug of the column to move'),
        position: z.number().describe('Target position index'),
        columns_count: z.number().optional().describe('Number of consecutive columns to move'),
        revision: z.string().optional().describe('Current grid revision'),
      }),
      execute: wrapExecute(async (args) => {
        const { grid_id, ...params } = args;
        return client.grids.moveColumns(grid_id, params);
      }),
    },
    {
      name: 'grid_clone',
      description:
        'Clone a dynamic table to a target page. If the target page does not exist, it will be created. Returns an async operation.',
      schema: z.object({
        grid_id: z.string().describe('Grid UUID identifier to clone'),
        target: z.string().describe('Target page slug for the cloned table'),
        title: z.string().min(1).max(255).optional().describe('New title for the cloned table'),
        with_data: z.boolean().optional().describe('Copy table data as well (default: false)'),
      }),
      execute: wrapExecute(async (args) => {
        const { grid_id, ...params } = args;
        return client.grids.clone(grid_id, params);
      }),
    },
  ];
}
