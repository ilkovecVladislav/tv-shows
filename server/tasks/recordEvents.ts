import { analyticsEvents } from '../store.ts';
import type { AnalyticsBatch, AnalyticsEvent } from '../types.ts';

// shortcut: в памяти последние 5000 событий, старые вытесняются; заменить на базу, если нужна длинная история
const MAX_EVENTS = 5000;

/**
 * Запоминает пакет событий аналитики. User-Agent приходит с самим запросом,
 * поэтому он общий у всех событий пакета.
 */
export function recordEvents(batch: AnalyticsBatch, userAgent: string | undefined): void {
  const stored = batch.events.map((event): AnalyticsEvent => ({
    ...event,
    userAgent: userAgent ?? '',
    viewport: batch.viewport,
  }));
  analyticsEvents.push(...stored);
  analyticsEvents.splice(0, Math.max(0, analyticsEvents.length - MAX_EVENTS));
}
