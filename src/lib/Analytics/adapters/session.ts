import type { AnalyticsOptions } from '../types';

// один визит = одна загрузка страницы: идентификатор живёт столько же, сколько вкладка
const sessionId = crypto.randomUUID();
const startedAt = Date.now();
let getUser: AnalyticsOptions['getUser'] = () => null;

/** Запоминает, у кого спрашивать текущего пользователя; до этого все события — гостевые. */
export function setUserSource(options: AnalyticsOptions): void {
  getUser = options.getUser;
}

/** Данные визита, общие для всех событий: идентификатор, время начала и тот, кто вошёл. */
export function getSession(): { sessionId: string; startedAt: number; email: string | null } {
  return { sessionId, startedAt, email: getUser()?.email ?? null };
}
