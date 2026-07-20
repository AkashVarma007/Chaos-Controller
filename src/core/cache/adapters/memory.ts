import type { CachePort } from '../port';

export const createMemoryCache = (): CachePort => {
  const map = new Map<string, { v: unknown; exp?: number }>();
  return {
    get<T>(key: string): T | undefined {
      const it = map.get(key);
      if (!it) return undefined;
      if (it.exp && Date.now() > it.exp) {
        map.delete(key);
        return undefined;
      }
      return it.v as T;
    },
    set<T>(key: string, value: T, ttlMs?: number) {
      map.set(key, { v: value, exp: ttlMs ? Date.now() + ttlMs : undefined });
    },
    delete(key: string) { map.delete(key); },
    clear() { map.clear(); },
  };
};


