import { analyticsEvents } from '../store.ts';
import type { AnalyticsEvent } from '../types.ts';

// shortcut: отдаются последние 200 событий, total при этом полный; добавить пагинацию, если понадобится вся история
const HISTORY_LIMIT = 200;

/**
 * История действующего лица от новых к старым. Без email — общая история
 * гостей. Событий больше HISTORY_LIMIT отдаётся только последняя часть.
 */
export function listAnalyticsHistory(user: string | undefined): { events: AnalyticsEvent[]; total: number } {
  // email сравнивается так же, как при входе: без пробелов по краям и в нижнем регистре
  const email = user === undefined || user.trim() === '' ? null : user.trim().toLowerCase();
  const own = analyticsEvents.filter((event) => event.email === email);

  return { events: own.slice(-HISTORY_LIMIT).reverse(), total: own.length };
}
