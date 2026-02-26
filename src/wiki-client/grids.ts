import type { WikiClient } from './client.js';
import type {
  GridDetails,
  CreateGridParams,
  AddRowsParams,
  AddRowsResult,
  RemoveRowsParams,
  AddColumnsParams,
  RemoveColumnsParams,
  UpdateCellsParams,
  UpdateCellsResult,
  MoveRowsParams,
  MoveColumnsParams,
  CloneGridParams,
  OperationResult,
  RevisionResult,
} from './types.js';

export class GridsManager {
  constructor(private client: WikiClient) {}

  /** Создать динамическую таблицу */
  async create(params: CreateGridParams): Promise<GridDetails> {
    return this.client.request<GridDetails>('POST', '/v1/grids', params);
  }

  /** Получить динамическую таблицу */
  async get(
    id: string,
    options?: {
      fields?: string;
      filter?: string;
      only_cols?: string;
      only_rows?: string;
      revision?: number;
      sort?: string;
    },
  ): Promise<GridDetails> {
    const query: Record<string, string> = {};
    if (options?.fields) query.fields = options.fields;
    if (options?.filter) query.filter = options.filter;
    if (options?.only_cols) query.only_cols = options.only_cols;
    if (options?.only_rows) query.only_rows = options.only_rows;
    if (options?.revision) query.revision = String(options.revision);
    if (options?.sort) query.sort = options.sort;

    return this.client.request<GridDetails>('GET', `/v1/grids/${id}`, undefined, { query });
  }

  /** Обновить динамическую таблицу (заголовок, сортировка) */
  async update(id: string, params: { revision: string; title: string; default_sort?: any[] }): Promise<RevisionResult> {
    return this.client.request<RevisionResult>('POST', `/v1/grids/${id}`, params);
  }

  /** Удалить динамическую таблицу */
  async delete(id: string): Promise<void> {
    await this.client.request<{}>('DELETE', `/v1/grids/${id}`);
  }

  /** Добавить строки */
  async addRows(gridId: string, params: AddRowsParams): Promise<AddRowsResult> {
    return this.client.request<AddRowsResult>('POST', `/v1/grids/${gridId}/rows`, params);
  }

  /** Удалить строки */
  async removeRows(gridId: string, params: RemoveRowsParams): Promise<RevisionResult> {
    return this.client.request<RevisionResult>('DELETE', `/v1/grids/${gridId}/rows`, params);
  }

  /** Добавить колонки */
  async addColumns(gridId: string, params: AddColumnsParams): Promise<RevisionResult> {
    return this.client.request<RevisionResult>('POST', `/v1/grids/${gridId}/columns`, params);
  }

  /** Удалить колонки */
  async removeColumns(gridId: string, params: RemoveColumnsParams): Promise<RevisionResult> {
    return this.client.request<RevisionResult>('DELETE', `/v1/grids/${gridId}/columns`, params);
  }

  /** Обновить ячейки */
  async updateCells(gridId: string, params: UpdateCellsParams): Promise<UpdateCellsResult> {
    return this.client.request<UpdateCellsResult>('POST', `/v1/grids/${gridId}/cells`, params);
  }

  /** Переместить строки */
  async moveRows(gridId: string, params: MoveRowsParams): Promise<RevisionResult> {
    return this.client.request<RevisionResult>('POST', `/v1/grids/${gridId}/rows/move`, params);
  }

  /** Переместить колонки */
  async moveColumns(gridId: string, params: MoveColumnsParams): Promise<RevisionResult> {
    return this.client.request<RevisionResult>('POST', `/v1/grids/${gridId}/columns/move`, params);
  }

  /** Клонировать таблицу */
  async clone(gridId: string, params: CloneGridParams): Promise<OperationResult> {
    return this.client.request<OperationResult>('POST', `/v1/grids/${gridId}/clone`, params);
  }
}
