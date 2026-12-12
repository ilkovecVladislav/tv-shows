import type { AnalyticsEventName, AnalyticsEventParams } from '../../../types/analytics';
import { readCurrentPath } from '../core/pageContext';
import { enqueueEvent } from './eventQueue';
import { getSession } from './session';

/**
 * Записывает действие пользователя. Событие сразу получает время, страницу и
 * того, кто был в системе в момент действия: выход из аккаунта остаётся
 * событием пользователя, а не гостя. Исключений не бросает — аналитика не
 * должна ломать приложение.
 */
export function trackEvent<K extends AnalyticsEventName>(name: K, params: AnalyticsEventParams[K]): void {
  try {
    const { sessionId, email } = getSession();
    enqueueEvent({ name, timestamp: Date.now(), path: readCurrentPath(), params, email, sessionId });
  } catch {
    // событие теряется, приложение продолжает работать
  }
}
