import type { ColorScheme } from '../../hooks/useSystemColorScheme';
import type { User } from '../../types/user';

export type AppShellViewModel = {
  /** сессия проверена — страницы можно показывать, не мигая состоянием «гость» */
  isReady: boolean;
  user: User | null;
  /** адрес текущей страницы — по нему подсвечивается пункт навигации */
  pathname: string;
  /** тема, применённая к корню: ручной выбор или схема системы */
  theme: ColorScheme;
  isLoggingOut: boolean;
  logoutError: string | null;
  onLogout: () => void;
};
