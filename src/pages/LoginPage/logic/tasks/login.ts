import { fetchLogin } from '../../../../api/auth';
import { useSessionStore } from '../../../../store/session';
import { loadFavorites } from '../../../../tasks/loadFavorites';
import { isRecord } from '../../../../utils/json';

/**
 * Входит по email: сервер ставит сессионную cookie, приложение запоминает
 * пользователя и сразу загружает его избранное.
 */
export async function login(email: string): Promise<void> {
  const raw = await fetchLogin(email);
  if (!isRecord(raw) || typeof raw.email !== 'string' || typeof raw.isAdmin !== 'boolean') {
    throw new Error('Сервер вернул неожиданный формат ответа');
  }

  useSessionStore.setState({ user: { email: raw.email, isAdmin: raw.isAdmin } });
  await loadFavorites();
}
