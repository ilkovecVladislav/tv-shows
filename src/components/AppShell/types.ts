import type { User } from '../../types/user';

export type AppShellViewModel = {
  /** сессия проверена — страницы можно показывать, не мигая состоянием «гость» */
  isReady: boolean;
  user: User | null;
  /** адрес текущей страницы — по нему подсвечивается пункт навигации */
  pathname: string;
  isLoggingOut: boolean;
  logoutError: string | null;
  onLogout: () => void;
};
