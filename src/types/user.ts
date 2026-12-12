/** Пользователь, под которым выполнен вход. */
export interface User {
  email: string;
  /** открывает доступ к странице аналитики */
  isAdmin: boolean;
}
