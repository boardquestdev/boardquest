import type { Method } from 'axios';
import { api } from './api';

export class ApiRequestError extends Error {
  status: number;
  data?: any;

  constructor(message: string, status: number, data?: any) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.data = data;
  }
}

export async function apiFetch<T = any>(
  path: string,
  options: {
    method?: string;
    body?: string | Record<string, any>;
    headers?: Record<string, string>;
  } = {}
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = normalizedPath.startsWith('/game-app')
    ? normalizedPath
    : `/game-app${normalizedPath}`;

  let dataPayload: any = undefined;
  if (options.body !== undefined) {
    if (typeof options.body === 'string') {
      try {
        dataPayload = JSON.parse(options.body);
      } catch {
        dataPayload = options.body;
      }
    } else {
      dataPayload = options.body;
    }
  }

  try {
    const response = await api.request({
      url,
      method: (options.method || 'GET') as Method,
      data: dataPayload,
      headers: options.headers,
    });
    const json = response.data;
    return (json && typeof json === 'object' && 'data' in json ? json.data : json) as T;
  } catch (err: any) {
    const status = err?.response?.status ?? 500;
    const data = err?.response?.data;
    const message =
      data?.message || data?.error || err?.message || `Request failed (${status})`;
    throw new ApiRequestError(message, status, data);
  }
}
