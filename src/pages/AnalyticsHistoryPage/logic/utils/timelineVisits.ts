import type { AnalyticsRecord } from '../../../../types/analytics';
import { describeAnalyticsEvent } from '../../../../utils/analyticsEvent';
import { categorizeAnalyticsEvent } from '../../../../utils/analyticsEventCategory';
import { describeUserAgent } from '../../../../utils/describeUserAgent';
import { formatDurationRu } from '../../../../utils/formatDurationRu';
import { formatRuDateTime, formatRuTime } from '../../../../utils/ruDateTime';
import type { AnalyticsFilterChip } from '../../types';
import type { AnalyticsVisit } from '../../VisitTimeline';

/**
 * Собирает события в визиты — группы по sessionId, от новых визитов к старым;
 * события внутри визита идут по времени. Фильтр оставляет одну категорию.
 */
export function buildTimelineVisits(
  events: readonly AnalyticsRecord[],
  filter: AnalyticsFilterChip['value'],
): AnalyticsVisit[] {
  const matched = events.filter((event) => filter === 'all' || categorizeAnalyticsEvent(event.name) === filter);

  const groups = new Map<string, AnalyticsRecord[]>();
  for (const event of matched) {
    const own = groups.get(event.sessionId) ?? [];
    own.push(event);
    groups.set(event.sessionId, own);
  }

  const visits = [...groups.entries()]
    .map(([id, own]) => ({
      id,
      own: own.sort((first, second) => first.timestamp - second.timestamp),
    }))
    .sort((first, second) => (first.own[0]?.timestamp ?? 0) - (second.own[0]?.timestamp ?? 0));

  return visits.map((visit) => toVisit(visit.id, visit.own));
}

function toVisit(id: string, events: readonly AnalyticsRecord[]): AnalyticsVisit {
  const first = events[0];
  if (first === undefined) return { id, title: '', meta: '', events: [] };

  // длительность известна, только если вкладка успела попрощаться со страницей
  const end = events.find((event) => event.name === 'session_end');
  const parts = [
    describeUserAgent(first.userAgent),
    first.viewport,
    end === undefined ? null : formatDurationRu(end.timestamp - first.timestamp),
  ];

  return {
    id,
    title: formatRuDateTime(first.timestamp),
    meta: parts
      .filter((part): part is string => part !== null)
      .join(' · '),
    events: events.map((event) => ({ time: formatRuTime(event.timestamp), description: describeAnalyticsEvent(event) })),
  };
}
