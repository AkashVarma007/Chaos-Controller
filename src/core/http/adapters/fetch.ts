import type { HttpPort, HttpRequest } from '../port';

export const createFetchHttp = (): HttpPort => ({
  async request<T>(url: string, opts?: HttpRequest): Promise<T> {
    const res = await fetch(url, {
      method: opts?.method ?? 'GET',
      headers: { 'content-type': 'application/json', ...(opts?.headers ?? {}) },
      body: opts?.body ? JSON.stringify(opts.body) : undefined,
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return (await res.json()) as T;
    return (await res.text()) as unknown as T;
  },
});


