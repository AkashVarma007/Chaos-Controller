export type ConfigPort = {
  get<T = unknown>(key: string, fallback?: T): T;
};


