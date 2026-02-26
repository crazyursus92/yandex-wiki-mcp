import {
  WikiError,
  NotFound,
  Unauthorized,
  Forbidden,
  BadRequest,
  ServerError,
} from './exceptions.js';
import { PagesManager } from './pages.js';
import { GridsManager } from './grids.js';
import type { WikiClientConfig } from './types.js';

export class WikiClient {
  private baseUrl: string;
  private token: string;
  private iamToken?: string;
  private orgId?: string;
  private cloudOrgId?: string;

  public pages: PagesManager;
  public grids: GridsManager;

  constructor(config: WikiClientConfig) {
    this.baseUrl = config.baseUrl || 'https://api.wiki.yandex.net';
    this.token = config.token || '';
    this.iamToken = config.iamToken;
    this.orgId = config.orgId;
    this.cloudOrgId = config.cloudOrgId;

    this.pages = new PagesManager(this);
    this.grids = new GridsManager(this);
  }

  async request<T>(
    method: string,
    path: string,
    body?: any,
    options: { headers?: Record<string, string>; query?: Record<string, string> } = {},
  ): Promise<T> {
    let url = `${this.baseUrl}${path}`;

    if (options.query) {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(options.query)) {
        if (value !== undefined && value !== '') {
          params.append(key, value);
        }
      }
      const qs = params.toString();
      if (qs) {
        url += `?${qs}`;
      }
    }

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.iamToken) {
      headers['Authorization'] = `Bearer ${this.iamToken}`;
    } else {
      headers['Authorization'] = `OAuth ${this.token}`;
    }

    if (this.cloudOrgId) {
      headers['X-Cloud-Org-Id'] = this.cloudOrgId;
    } else if (this.orgId) {
      headers['X-Org-Id'] = this.orgId;
    }

    const fetchOptions: RequestInit = { method, headers };
    if (body !== undefined) {
      fetchOptions.body = JSON.stringify(body);
    }

    try {
      const response = await fetch(url, fetchOptions);

      if (!response.ok) {
        await this.handleError(response);
      }

      const contentType = response.headers.get('content-type');
      if (response.status === 204 || !contentType || !contentType.includes('application/json')) {
        return {} as T;
      }

      const data = await response.json();
      return data as T;
    } catch (error) {
      if (error instanceof WikiError) {
        throw error;
      }
      throw new WikiError(`Request failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  private async handleError(response: Response): Promise<never> {
    let message = `HTTP ${response.status}`;

    try {
      const data = await response.json();
      if (data.error_message) {
        message = data.error_message;
      } else if (data.detail) {
        message = typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail);
      } else if (data.message) {
        message = data.message;
      } else {
        message = JSON.stringify(data);
      }
    } catch {
      // Не удалось разобрать ответ как JSON
    }

    switch (response.status) {
      case 400:
        throw new BadRequest(message);
      case 401:
        throw new Unauthorized(message);
      case 403:
        throw new Forbidden(message);
      case 404:
        throw new NotFound(message);
      default:
        if (response.status >= 500) {
          throw new ServerError(message);
        }
        throw new WikiError(message, response.status);
    }
  }
}
