import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { useSessionStore } from '../../../store/session';
import type { AppShellViewModel } from '../types';
import { restoreSession } from './tasks/restoreSession';
import { logout } from './tasks/logout';

export function usePresenter(): AppShellViewModel {
  const user = useSessionStore((state) => state.user);
  const { pathname } = useLocation();
  const [isReady, setIsReady] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  // сессия восстанавливается один раз при старте приложения
  useEffect(() => {
    restoreSession().then(() => setIsReady(true));
  }, []);

  const onLogout = async () => {
    setIsLoggingOut(true);
    setLogoutError(null);
    try {
      await logout();
    } catch {
      setLogoutError('Не удалось выйти. Проверьте подключение к сети.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return { isReady, user, pathname, isLoggingOut, logoutError, onLogout };
}
