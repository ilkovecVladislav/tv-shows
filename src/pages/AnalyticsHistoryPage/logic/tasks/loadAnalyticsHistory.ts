import { fetchAnalyticsHistory } from '../../../../api/analytics';
import type { AnalyticsHistory, AnalyticsRecord } from '../../../../types/analytics';
import { toAnalyticsRecord } from '../../../../utils/analyticsEvent';
import { getNumber, isRecord } from '../../../../utils/json';

/**
 * История действий пользователя или всех гостей: от новых событий к старым.
 * Неверная обёртка считается ошибкой; невалидные события отбрасываются.
 */
export async function loadAnalyticsHistory(user: string | null, signal?: AbortSignal): Promise<AnalyticsHistory> {
  const raw = await fetchAnalyticsHistory(user, signal);
  const history = toHistory(raw);
  if (history === null) throw new Error('Сервер вернул неожиданный формат ответа');
  return history;
}

function toHistory(raw: unknown): AnalyticsHistory | null {
  if (!isRecord(raw) || !Array.isArray(raw.events)) return null;

  const total = getNumber(raw.total);
  if (total === null) return null;

  const events = raw.events.map(toAnalyticsRecord).filter((event): event is AnalyticsRecord => event !== null);
  return { events, total };
}
