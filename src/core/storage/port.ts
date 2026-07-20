export type StoragePort = {
  addEntry<T>(key: string, value: T): void;
  readEntry<T>(key: string): T | null;
  updateEntry<T>(key: string, value: T): void;
  deleteEntry(key: string): void;
  clear(): void;
};

export type StorageFactory = (namespace: string) => StoragePort;


