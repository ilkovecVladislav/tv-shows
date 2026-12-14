import { fetchAnalyticsOverview } from '../../../../api/analytics';
import type { AnalyticsActor, AnalyticsOverview, AnalyticsUser } from '../../../../types/analytics';
import { getNumber, isRecord } from '../../../../utils/json';

/**
 * Сводка по аналитике для страницы-обзора. Валидирует ответ на границе:
 * неверная обёртка считается ошибкой целиком.
 */
export async function loadAnalyticsOverview(signal?: AbortSignal): Promise<AnalyticsOverview> {
  const raw = await fetchAnalyticsOverview(signal);
  const overview = toAnalyticsOverview(raw);
  if (overview === null) throw new Error('Сервер вернул неожиданный формат ответа');
  return overview;
}

function toAnalyticsOverview(raw: unknown): AnalyticsOverview | null {
  if (!isRecord(raw) || !isRecord(raw.summary) || !Array.isArray(raw.users)) return null;

  const eventCount = getNumber(raw.summary.eventCount);
  if (eventCount === null || !isRecord(raw.summary.eventsByName)) return null;

  const eventsByName: [string, number][] = [];
  for (const [name, count] of Object.entries(raw.summary.eventsByName)) {
    const value = getNumber(count);
    if (value === null) return null;
    eventsByName.push([name, value]);
  }

  const users: AnalyticsUser[] = [];
  for (const item of raw.users) {
    const actor = toActor(item);
    // в списке — только действующие лица с известным email
    if (actor === null || actor.email === null) return null;
    users.push({ ...actor, email: actor.email });
  }

  // null — допустимое значение: гостей могло ещё не быть
  const anonymous = raw.anonymous === null ? null : toActor(raw.anonymous);
  if (anonymous === null && raw.anonymous !== null) return null;

  return { summary: { eventCount, eventsByName: Object.fromEntries(eventsByName) }, users, anonymous };
}

function toActor(raw: unknown): AnalyticsActor | null {
  if (!isRecord(raw)) return null;

  const email = raw.email;
  if (typeof email !== 'string' && email !== null) return null;

  const eventCount = getNumber(raw.eventCount);
  const visitCount = getNumber(raw.visitCount);
  const firstEventAt = getNumber(raw.firstEventAt);
  const lastEventAt = getNumber(raw.lastEventAt);
  if (eventCount === null || visitCount === null || firstEventAt === null || lastEventAt === null) return null;

  return { email, eventCount, visitCount, firstEventAt, lastEventAt };
}
