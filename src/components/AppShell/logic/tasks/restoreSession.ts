import { fetchSession } from '../../../../api/auth';
import { trackEvent } from '../../../../lib/Analytics';
import { useSessionStore } from '../../../../store/session';
import { loadFavorites } from '../../../../tasks/loadFavorites';
import { isRecord } from '../../../../utils/json';

/**
 * Восстанавливает сессию из cookie при старте приложения. Если API недоступно
 * или отвечает неформатом, пользователь остаётся гостем — ошибки сети покажут
 * поиск и форма входа.
 */
export async function restoreSession(): Promise<void> {
  try {
    const raw = await fetchSession();
    if (!isRecord(raw) || typeof raw.isAdmin !== 'boolean' || (raw.email !== null && typeof raw.email !== 'string')) {
      throw new Error('Сервер вернул неожиданный формат ответа');
    }

    useSessionStore.setState({ user: raw.email === null ? null : { email: raw.email, isAdmin: raw.isAdmin } });
    if (raw.email !== null) await loadFavorites();
  } catch (error) {
    console.error('Не удалось восстановить сессию', error);
    trackEvent('request_failed', { source: 'session' });
  }
}
