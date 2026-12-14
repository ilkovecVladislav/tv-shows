import type { AnalyticsOptions } from '../types';
import { subscribePageHide } from '../core/pageLifecycle';
import { subscribeRuntimeErrors } from '../core/runtimeErrors';
import { flushEvents } from './eventQueue';
import { getSession, setUserSource } from './session';
import { trackEvent } from './trackEvent';

/**
 * Запускает аналитику: запоминает источник пользователя и подписывается на
 * уход со страницы и непойманные ошибки. При скрытии вкладки накопленные
 * события уходят сразу — страница может уже не вернуться. Возвращённая
 * функция снимает подписки; очередь при этом не теряется.
 */
export function startAnalytics(options: AnalyticsOptions): () => void {
  setUserSource(options);
  const stopLifecycle = subscribePageHide((isFinal) => {
    if (isFinal) trackEvent('session_end', { durationMs: Date.now() - getSession().startedAt });
    void flushEvents();
  });
  const stopErrors = subscribeRuntimeErrors((message) => trackEvent('js_error', { message }));

  return () => {
    stopLifecycle();
    stopErrors();
  };
}
