import { apiClient } from './client';

/**
 * Низкоуровневая абстракция эндпоинтов авторизации: только транспорт, без
 * валидации. Сессия живёт в httpOnly cookie — браузер отправляет её сам,
 * приложение с токеном не работает.
 */
export async function fetchLogin(email: string): Promise<unknown> {
  return apiClient.post('auth/login', { json: { email } }).json();
}

export async function fetchLogout(): Promise<void> {
  await apiClient.post('auth/logout');
}

/** Кто вошёл по текущей cookie: `{ email }` или `{ email: null }` для гостя. */
export async function fetchSession(): Promise<unknown> {
  return apiClient.get('auth/me').json();
}
