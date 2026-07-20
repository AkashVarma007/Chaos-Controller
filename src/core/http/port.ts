export type HttpRequest = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
};

export type HttpPort = {
  request<T = unknown>(url: string, opts?: HttpRequest): Promise<T>;
};


