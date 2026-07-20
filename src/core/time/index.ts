// Time adapter for timers/now; replaceable for testing or RxJS schedulers
export const now = () => Date.now();
export const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));
export const setSafeInterval = (cb: () => void, ms: number) => setInterval(cb, ms);
export const setSafeTimeout = (cb: () => void, ms: number) => setTimeout(cb, ms);


