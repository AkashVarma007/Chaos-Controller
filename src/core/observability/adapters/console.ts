import type { ObservabilityPort } from '../port';

export const createConsoleObservability = (): ObservabilityPort => ({
  log(message, context) {
    // eslint-disable-next-line no-console
    console.log(`[log] ${message}`, context ?? '');
  },
  metric(name, value, tags) {
    // eslint-disable-next-line no-console
    console.debug(`[metric] ${name}=${value}`, tags ?? '');
  },
  trace(span) {
    // eslint-disable-next-line no-console
    console.debug(`[trace] ${span.name} ${span.durationMs}ms ${span.error ? 'error' : 'ok'}`);
  },
});


