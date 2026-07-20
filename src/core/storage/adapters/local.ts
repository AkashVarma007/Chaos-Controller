import type { StorageFactory, StoragePort } from '../port';

const memory: Record<string, string> = {};

function getBackend() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) return window.localStorage;
  } catch {}
  return {
    getItem: (k: string) => memory[k] ?? null,
    setItem: (k: string, v: string) => { memory[k] = v; },
    removeItem: (k: string) => { delete memory[k]; },
    clear: () => { Object.keys(memory).forEach((k) => delete memory[k]); },
  } as Storage;
}

export const createLocalStorage: StorageFactory = (namespace: string): StoragePort => {
  const store = getBackend();
  const key = (k: string) => `${namespace}:${k}`;
  return {
    addEntry<T>(k: string, value: T) {
      store.setItem(key(k), JSON.stringify(value));
    },
    readEntry<T>(k: string): T | null {
      const v = store.getItem(key(k));
      if (v == null) return null;
      try { return JSON.parse(v) as T; } catch { return null; }
    },
    updateEntry<T>(k: string, value: T) {
      store.setItem(key(k), JSON.stringify(value));
    },
    deleteEntry(k: string) {
      store.removeItem(key(k));
    },
    clear() {
      // clear only this namespace
      const toDelete: string[] = [];
      for (let i = 0; i < store.length; i++) {
        const kk = store.key(i);
        if (kk && kk.startsWith(`${namespace}:`)) toDelete.push(kk);
      }
      toDelete.forEach((kk) => store.removeItem(kk));
    },
  };
};


