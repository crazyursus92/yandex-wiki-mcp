import type { WikiClient } from './client.js';
import type {
  PageDetails,
  CreatePageParams,
  UpdatePageParams,
  AppendContentParams,
  ClonePageParams,
  OperationResult,
  DeletePageResult,
  PaginatedResponse,
  PageResource,
  GridItem,
} from './types.js';

export class PagesManager {
  constructor(private client: WikiClient) {}

  /** Получить страницу по slug */
  async getBySlug(
    slug: string,
    options?: { fields?: string; raise_on_redirect?: boolean; revision_id?: number },
  ): Promise<PageDetails> {
    const query: Record<string, string> = { slug };
    if (options?.fields) query.fields = options.fields;
    if (options?.raise_on_redirect) query.raise_on_redirect = 'true';
    if (options?.revision_id) query.revision_id = String(options.revision_id);

    return this.client.request<PageDetails>('GET', '/v1/pages', undefined, { query });
  }

  /** Получить страницу по ID */
  async getById(
    id: number,
    options?: { fields?: string; raise_on_redirect?: boolean; revision_id?: number },
  ): Promise<PageDetails> {
    const query: Record<string, string> = {};
    if (options?.fields) query.fields = options.fields;
    if (options?.raise_on_redirect) query.raise_on_redirect = 'true';
    if (options?.revision_id) query.revision_id = String(options.revision_id);

    return this.client.request<PageDetails>('GET', `/v1/pages/${id}`, undefined, { query });
  }

  /** Создать страницу */
  async create(params: CreatePageParams, options?: { fields?: string; is_silent?: boolean }): Promise<PageDetails> {
    const query: Record<string, string> = {};
    if (options?.fields) query.fields = options.fields;
    if (options?.is_silent) query.is_silent = 'true';

    return this.client.request<PageDetails>('POST', '/v1/pages', params, { query });
  }

  /** Обновить параметры страницы */
  async update(
    id: number,
    params: UpdatePageParams,
    options?: { allow_merge?: boolean; fields?: string; is_silent?: boolean },
  ): Promise<PageDetails> {
    const query: Record<string, string> = {};
    if (options?.allow_merge) query.allow_merge = 'true';
    if (options?.fields) query.fields = options.fields;
    if (options?.is_silent) query.is_silent = 'true';

    return this.client.request<PageDetails>('POST', `/v1/pages/${id}`, params, { query });
  }

  /** Удалить страницу */
  async delete(id: number): Promise<DeletePageResult> {
    return this.client.request<DeletePageResult>('DELETE', `/v1/pages/${id}`);
  }

  /** Клонировать страницу */
  async clone(id: number, params: ClonePageParams): Promise<OperationResult> {
    return this.client.request<OperationResult>('POST', `/v1/pages/${id}/clone`, params);
  }

  /** Добавить контент к странице */
  async appendContent(
    id: number,
    params: AppendContentParams,
    options?: { fields?: string; is_silent?: boolean },
  ): Promise<PageDetails> {
    const query: Record<string, string> = {};
    if (options?.fields) query.fields = options.fields;
    if (options?.is_silent) query.is_silent = 'true';

    return this.client.request<PageDetails>('POST', `/v1/pages/${id}/append-content`, params, { query });
  }

  /** Получить динамические таблицы страницы */
  async getGrids(
    id: number,
    options?: {
      cursor?: string;
      order_by?: 'title' | 'created_at';
      order_direction?: 'asc' | 'desc';
      page_size?: number;
    },
  ): Promise<PaginatedResponse<GridItem>> {
    const query: Record<string, string> = {};
    if (options?.cursor) query.cursor = options.cursor;
    if (options?.order_by) query.order_by = options.order_by;
    if (options?.order_direction) query.order_direction = options.order_direction;
    if (options?.page_size) query.page_size = String(options.page_size);

    return this.client.request<PaginatedResponse<GridItem>>('GET', `/v1/pages/${id}/grids`, undefined, { query });
  }

  /** Получить ресурсы страницы (вложения, таблицы, документы) */
  async getResources(
    id: number,
    options?: {
      cursor?: string;
      order_by?: 'name_title' | 'created_at';
      order_direction?: 'asc' | 'desc';
      page_size?: number;
      q?: string;
      types?: string;
    },
  ): Promise<PaginatedResponse<PageResource>> {
    const query: Record<string, string> = {};
    if (options?.cursor) query.cursor = options.cursor;
    if (options?.order_by) query.order_by = options.order_by;
    if (options?.order_direction) query.order_direction = options.order_direction;
    if (options?.page_size) query.page_size = String(options.page_size);
    if (options?.q) query.q = options.q;
    if (options?.types) query.types = options.types;

    return this.client.request<PaginatedResponse<PageResource>>('GET', `/v1/pages/${id}/resources`, undefined, {
      query,
    });
  }
}
