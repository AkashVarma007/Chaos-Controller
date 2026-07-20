import type { ConfigPort } from '../port';

export const createStaticConfig = (map: Record<string, unknown> = {}): ConfigPort => ({
  get<T = unknown>(key: string, fallback?: T): T {
    return (map[key] as T) ?? (fallback as T);
  },
});


