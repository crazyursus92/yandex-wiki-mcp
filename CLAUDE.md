# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MCP server for Yandex Wiki API — provides read/write access to wiki pages and dynamic tables (grids) via the Model Context Protocol.

## Commands

```bash
npm run serve     # Dev mode (tsx, runs TypeScript directly)
npm run build     # Compile TypeScript to dist/
npm start         # Production (runs compiled JS from dist/)
npx tsc --noEmit  # Type-check without emitting
```

## Architecture

```
src/
├── server.ts              # Entry point: MCP server setup, tool registration, stdio transport
├── wiki-client/           # HTTP client for Yandex Wiki API (https://api.wiki.yandex.net/v1)
│   ├── client.ts          # WikiClient — core HTTP, auth headers (OAuth/IAM + OrgId/CloudOrgId)
│   ├── pages.ts           # PagesManager — CRUD pages, resources, grids
│   ├── grids.ts           # GridsManager — CRUD dynamic tables, rows, columns, cells
│   ├── exceptions.ts      # WikiError hierarchy (NotFound, Unauthorized, Forbidden, BadRequest, ServerError)
│   └── types.ts           # All TypeScript interfaces for API request/response shapes
└── tools/                 # MCP tool definitions (21 tools total)
    ├── pages.ts           # 9 page tools (createPageTools)
    ├── grids.ts           # 12 grid tools (createGridTools)
    ├── types.ts           # ToolDefinition interface, success/error/wrapExecute helpers
    └── index.ts           # createAllTools aggregator
```

### Key Patterns

- **Manager pattern**: `WikiClient` holds `PagesManager` and `GridsManager`. Each manager calls `client.request<T>()` for typed HTTP.
- **Tool definition**: Each tool module exports `createXxxTools(client)` returning `ToolDefinition[]`. Zod schemas validate input; `wrapExecute()` wraps execution with success/error formatting.
- **Server registration**: Uses low-level `Server` class (not `McpServer`), `setRequestHandler` for `ListToolsRequest` and `CallToolRequest`. Schemas pre-converted to JSON Schema via `z.toJSONSchema()`.
- **Auth**: Supports OAuth token (`Authorization: OAuth`) or IAM token (`Authorization: Bearer`) + org header (`X-Org-Id` or `X-Cloud-Org-Id`).

### Adding a New Tool

1. Add API method to the appropriate manager in `wiki-client/`
2. Add types to `wiki-client/types.ts`
3. Add tool definition in `tools/` with Zod schema (use `.describe()` on every field)
4. Export via `createXxxTools()` and include in `tools/index.ts`

## Environment Variables

Requires one auth token (`YANDEX_WIKI_TOKEN` or `YANDEX_WIKI_IAM_TOKEN`) and one org ID (`YANDEX_WIKI_ORG_ID` or `YANDEX_WIKI_CLOUD_ORG_ID`).

## API Reference

Base URL: `https://api.wiki.yandex.net/v1`
Docs: https://yandex.ru/support/wiki/en/api-ref/about
