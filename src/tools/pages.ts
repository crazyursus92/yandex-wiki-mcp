import { z } from 'zod';
import type { WikiClient } from '../wiki-client/index.js';
import type { ToolDefinition } from './types.js';
import { wrapExecute } from './types.js';

export function createPageTools(client: WikiClient): ToolDefinition[] {
  return [
    {
      name: 'page_get_by_slug',
      description:
        'Get a Yandex Wiki page by its slug (URL path). Returns page details including id, slug, title, page_type. Use "fields" parameter to include additional data like attributes, breadcrumbs, content, redirect.',
      schema: z.object({
        slug: z.string().describe('Page slug (URL path), e.g. "users/my-team/docs"'),
        fields: z
          .string()
          .optional()
          .describe('Comma-separated additional fields to return: attributes, breadcrumbs, content, redirect'),
        raise_on_redirect: z.boolean().optional().describe('Return error if page has redirect (default: false)'),
        revision_id: z.number().optional().describe('Specific page revision ID to retrieve'),
      }),
      execute: wrapExecute(async (args) => {
        return client.pages.getBySlug(args.slug, {
          fields: args.fields,
          raise_on_redirect: args.raise_on_redirect,
          revision_id: args.revision_id,
        });
      }),
    },
    {
      name: 'page_get_by_id',
      description:
        'Get a Yandex Wiki page by its numeric ID. Returns page details including id, slug, title, page_type. Use "fields" parameter to include additional data.',
      schema: z.object({
        page_id: z.number().describe('Numeric page identifier'),
        fields: z
          .string()
          .optional()
          .describe('Comma-separated additional fields to return: attributes, breadcrumbs, content, redirect'),
        raise_on_redirect: z.boolean().optional().describe('Return error if page has redirect (default: false)'),
        revision_id: z.number().optional().describe('Specific page revision ID to retrieve'),
      }),
      execute: wrapExecute(async (args) => {
        return client.pages.getById(args.page_id, {
          fields: args.fields,
          raise_on_redirect: args.raise_on_redirect,
          revision_id: args.revision_id,
        });
      }),
    },
    {
      name: 'page_create',
      description:
        'Create a new Yandex Wiki page. Supports page types: page (wiki markup), wysiwyg, grid (dynamic table), cloud_page, template.',
      schema: z.object({
        page_type: z
          .enum(['page', 'grid', 'cloud_page', 'wysiwyg', 'template'])
          .describe('Type of page to create'),
        title: z.string().min(1).max(255).describe('Page title'),
        slug: z.string().describe('Page slug (URL path), e.g. "users/my-team/new-doc"'),
        content: z.string().optional().describe('Page content (wiki markup or text)'),
        grid_format: z.enum(['yfm', 'wom', 'plain']).optional().describe('Text format for grid columns'),
        fields: z
          .string()
          .optional()
          .describe('Comma-separated additional fields to return in response'),
        is_silent: z.boolean().optional().describe('Suppress notifications (default: false)'),
      }),
      execute: wrapExecute(async (args) => {
        const { fields, is_silent, ...params } = args;
        return client.pages.create(params, { fields, is_silent });
      }),
    },
    {
      name: 'page_update',
      description:
        'Update a Yandex Wiki page title and/or content. Use allow_merge=true for concurrent editing with 3-way merge.',
      schema: z.object({
        page_id: z.number().describe('Numeric page identifier'),
        title: z.string().min(1).max(255).describe('New page title'),
        content: z.string().optional().describe('New page content'),
        allow_merge: z
          .boolean()
          .optional()
          .describe('Merge concurrent edits with 3-way-merge (default: false, returns conflict)'),
        fields: z.string().optional().describe('Comma-separated additional fields to return in response'),
        is_silent: z.boolean().optional().describe('Suppress notifications (default: false)'),
      }),
      execute: wrapExecute(async (args) => {
        const { page_id, allow_merge, fields, is_silent, ...params } = args;
        return client.pages.update(page_id, params, { allow_merge, fields, is_silent });
      }),
    },
    {
      name: 'page_delete',
      description: 'Delete a Yandex Wiki page. Returns a recovery token that can be used to restore the page.',
      schema: z.object({
        page_id: z.number().describe('Numeric page identifier to delete'),
      }),
      execute: wrapExecute(async (args) => {
        return client.pages.delete(args.page_id);
      }),
    },
    {
      name: 'page_clone',
      description: 'Clone (copy) a Yandex Wiki page to a new location. Returns an async operation with status URL.',
      schema: z.object({
        page_id: z.number().describe('Numeric page identifier to clone'),
        target: z.string().describe('Target slug for the cloned page'),
        title: z.string().min(1).max(255).optional().describe('New title for the cloned page'),
        subscribe_me: z.boolean().optional().describe('Subscribe to changes on the new page (default: false)'),
      }),
      execute: wrapExecute(async (args) => {
        const { page_id, ...params } = args;
        return client.pages.clone(page_id, params);
      }),
    },
    {
      name: 'page_append_content',
      description:
        'Append content to a Yandex Wiki page. Can add content at top/bottom of the page, to a specific section, or at an anchor position.',
      schema: z.object({
        page_id: z.number().describe('Numeric page identifier'),
        content: z.string().min(1).describe('Content to append'),
        location: z
          .enum(['top', 'bottom'])
          .optional()
          .describe('Where to append content on the page (default: bottom)'),
        section_id: z.number().optional().describe('Section ID to append content to'),
        section_location: z
          .enum(['top', 'bottom'])
          .optional()
          .describe('Where within the section to append (default: bottom)'),
        anchor_name: z.string().optional().describe('Anchor name to append content at'),
        anchor_fallback: z.boolean().optional().describe('Use fallback if anchor not found (default: false)'),
        anchor_regex: z.boolean().optional().describe('Treat anchor name as regex (default: false)'),
        fields: z.string().optional().describe('Comma-separated additional fields to return'),
        is_silent: z.boolean().optional().describe('Suppress notifications (default: false)'),
      }),
      execute: wrapExecute(async (args) => {
        const { page_id, content, location, section_id, section_location, anchor_name, anchor_fallback, anchor_regex, fields, is_silent } = args;

        const params: any = { content };
        if (location) params.body = { location };
        if (section_id !== undefined) params.section = { id: section_id, location: section_location || 'bottom' };
        if (anchor_name) params.anchor = { name: anchor_name, fallback: anchor_fallback, regex: anchor_regex };

        return client.pages.appendContent(page_id, params, { fields, is_silent });
      }),
    },
    {
      name: 'page_get_grids',
      description: 'Get dynamic tables (grids) associated with a Yandex Wiki page.',
      schema: z.object({
        page_id: z.number().describe('Numeric page identifier'),
        order_by: z.enum(['title', 'created_at']).optional().describe('Sort field'),
        order_direction: z.enum(['asc', 'desc']).optional().describe('Sort direction (default: asc)'),
        page_size: z.number().min(1).max(50).optional().describe('Results per page (default: 25)'),
        cursor: z.string().optional().describe('Pagination cursor'),
      }),
      execute: wrapExecute(async (args) => {
        const { page_id, ...options } = args;
        return client.pages.getGrids(page_id, options);
      }),
    },
    {
      name: 'page_get_resources',
      description:
        'Get resources (attachments, grids, sharepoint documents) of a Yandex Wiki page. Supports filtering by type and text search.',
      schema: z.object({
        page_id: z.number().describe('Numeric page identifier'),
        q: z.string().max(255).optional().describe('Search query for resource title'),
        types: z
          .string()
          .optional()
          .describe('Comma-separated resource types to filter: attachment, sharepoint_resource, grid'),
        order_by: z.enum(['name_title', 'created_at']).optional().describe('Sort field'),
        order_direction: z.enum(['asc', 'desc']).optional().describe('Sort direction (default: asc)'),
        page_size: z.number().min(1).max(50).optional().describe('Results per page (default: 25)'),
        cursor: z.string().optional().describe('Pagination cursor'),
      }),
      execute: wrapExecute(async (args) => {
        const { page_id, ...options } = args;
        return client.pages.getResources(page_id, options);
      }),
    },
  ];
}
