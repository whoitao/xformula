export interface CopyAnalyticsEvent {
  type: 'copy';
  formulaId: string;
  subject: string;
  stage: string;
  category: string;
  format: string;
  mode: 'inline' | 'block';
  kind: 'text' | 'html' | 'image';
  surface: string;
  lang: string;
}

export interface NoResultSearchAnalyticsEvent {
  type: 'search_no_result';
  query: string;
  lang: string;
}

export type AnalyticsEvent = CopyAnalyticsEvent | NoResultSearchAnalyticsEvent;

export type AnalyticsTransport = (endpoint: string, body: string) => boolean | Promise<boolean> | void;

export interface AnalyticsOptions {
  endpoint?: string;
  transport?: AnalyticsTransport;
  batchSize?: number;
  flushIntervalMs?: number;
  maxQueue?: number;
}

export interface Analytics {
  readonly enabled: boolean;
  track(event: AnalyticsEvent): void;
  flush(): Promise<boolean>;
}

function defaultTransport(endpoint: string, body: string): Promise<boolean> {
  if (typeof fetch !== 'function') return Promise.resolve(false);
  return fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
    credentials: 'omit',
    mode: typeof window === 'undefined' ? undefined : 'cors',
  })
    .then((response) => response.ok)
    .catch(() => false);
}

export function createAnalytics(options: AnalyticsOptions = {}): Analytics {
  const endpoint = (options.endpoint ?? '').trim();
  const transport = options.transport ?? defaultTransport;
  const batchSize = Math.max(1, options.batchSize ?? 10);
  const flushIntervalMs = Math.max(0, options.flushIntervalMs ?? 5000);
  const maxQueue = Math.max(batchSize, options.maxQueue ?? 100);
  const queue: AnalyticsEvent[] = [];
  let timer: ReturnType<typeof setTimeout> | null = null;

  const clearTimer = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const analytics: Analytics = {
    enabled: endpoint.length > 0,
    track(event) {
      if (!endpoint) return;
      if (queue.length >= maxQueue) queue.shift();
      queue.push(event);
      if (queue.length >= batchSize) {
        clearTimer();
        void analytics.flush();
        return;
      }
      if (timer === null && flushIntervalMs > 0 && typeof window !== 'undefined') {
        timer = setTimeout(() => {
          timer = null;
          void analytics.flush();
        }, flushIntervalMs);
      }
    },
    async flush() {
      clearTimer();
      if (!endpoint || queue.length === 0) return true;
      const batch = queue.splice(0, queue.length);
      try {
        const result = await transport(endpoint, JSON.stringify({ events: batch }));
        return result === undefined ? true : Boolean(result);
      } catch {
        return false;
      }
    },
  };

  return analytics;
}
