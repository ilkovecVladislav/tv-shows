import { fetchLogout } from '../../../../api/auth';
import { useFavoritesStore } from '../../../../store/favorites';
import { useSessionStore } from '../../../../store/session';

/** Завершает сессию на сервере и очищает пользователя и его избранное в сторе. */
export async function logout(): Promise<void> {
  await fetchLogout();
  useFavoritesStore.setState({ shows: [], status: 'idle' });
  useSessionStore.setState({ user: null });
}
