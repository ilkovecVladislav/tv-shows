import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { useSystemColorScheme } from '../../../hooks/useSystemColorScheme';
import { startAnalytics, trackEvent, usePageViews } from '../../../lib/Analytics';
import { connectFlags } from '../../../lib/FeatureFlags';
import { useSessionStore } from '../../../store/session';
import { useThemeStore } from '../../../store/theme';
import type { AppShellViewModel } from '../types';
import { restoreSession } from './tasks/restoreSession';
import { logout } from './tasks/logout';

export function usePresenter(): AppShellViewModel {
  const user = useSessionStore((state) => state.user);
  const { pathname } = useLocation();
  // тема корня: ручной выбор, а для «система» — текущая схема ОС
  const themePreference = useThemeStore((state) => state.preference);
  const systemScheme = useSystemColorScheme();
  const theme = themePreference === 'system' ? systemScheme : themePreference;
  const [isReady, setIsReady] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  // поток фича-флагов открывается вместе с приложением: карточки рендерятся уже с актуальными значениями
  useEffect(() => connectFlags(), []);

  // сессия восстанавливается один раз при старте приложения
  useEffect(() => {
    restoreSession().then(() => setIsReady(true));
  }, []);

  // аналитика ждёт ухода со страницы, чтобы отправить накопленные события; кто вошёл, она спрашивает у стора
  useEffect(() => startAnalytics({ getUser: () => useSessionStore.getState().user }), []);

  // начало визита и просмотры — после восстановления сессии, чтобы событие принадлежало вошедшему пользователю
  usePageViews(pathname, isReady);

  const onLogout = async () => {
    trackEvent('logout_click', {});
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
    } catch {
      setLogoutError('Не удалось выйти. Проверьте подключение к сети.');
      trackEvent('request_failed', { source: 'logout' });
    } finally {
      setIsLoggingOut(false);
    }
  };

  return { isReady, user, pathname, theme, isLoggingOut, logoutError, onLogout };
}
