import { fetchSession } from '../../../../api/auth';
import { useSessionStore } from '../../../../store/session';
import { loadFavorites } from '../../../../tasks/loadFavorites';
import { isRecord } from '../../../../utils/json';

/**
 * Восстанавливает сессию из cookie при старте приложения. Если API недоступен
 * или отвечает неформатом, пользователь остаётся гостем — ошибки сети покажут
 * поиск и форма входа.
 */
export async function restoreSession(): Promise<void> {
  try {
    const raw = await fetchSession();
    if (!isRecord(raw) || (raw.email !== null && typeof raw.email !== 'string')) {
      throw new Error('Сервер вернул неожиданный формат ответа');
    }

    useSessionStore.setState({ user: raw.email === null ? null : { email: raw.email } });
    if (raw.email !== null) await loadFavorites();
  } catch (error) {
    console.error('Не удалось восстановить сессию', error);
  }
}
