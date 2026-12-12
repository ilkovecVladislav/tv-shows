import { useEffect } from 'react';
import { readReferrer } from '../core/pageContext';
import { trackEvent } from './trackEvent';

// состояние модуля, а не компонента: AppShell один, а выгрузка страницы начинается заново
let lastPath: string | null = null;
let hasSessionStarted = false;

/**
 * Начало визита и просмотры страниц. События уходят только когда сессия уже
 * восстановлена (enabled): иначе первый просмотр вошедшего пользователя попал
 * бы к гостям. Подряд идущие повторы одного пути не считаются — заодно это
 * убирает дубль от двойного вызова эффекта в StrictMode.
 */
export function usePageViews(pathname: string, enabled: boolean): void {
  useEffect(() => {
    if (!enabled) return;

    if (!hasSessionStarted) {
      hasSessionStarted = true;
      trackEvent('session_start', { referrer: readReferrer() });
    }
    if (pathname === lastPath) return;

    trackEvent('page_view', { from: lastPath });
    lastPath = pathname;
  }, [pathname, enabled]);
}
