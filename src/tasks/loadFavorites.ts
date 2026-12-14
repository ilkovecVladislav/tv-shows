import { fetchFavorites } from '../api/favorites';
import { trackEvent } from '../lib/Analytics';
import { useFavoritesStore } from '../store/favorites';
import { isRecord } from '../utils/json';
import { toShow } from '../utils/show';
import type { Show } from '../types/show';

/**
 * Загружает избранное текущего пользователя в стор. Ошибка не бросается, а
 * попадает в статус: его показывает страница избранного, карточки продолжают работать.
 */
export async function loadFavorites(): Promise<void> {
  useFavoritesStore.setState({ shows: [], status: 'loading' });
  try {
    const raw = await fetchFavorites();
    if (!isRecord(raw) || !Array.isArray(raw.shows)) {
      throw new Error('Сервер вернул неожиданный формат ответа');
    }
    const shows = raw.shows.map(toShow).filter((show): show is Show => show !== null);
    useFavoritesStore.setState({ shows, status: 'success' });
  } catch {
    useFavoritesStore.setState({ status: 'error' });
    trackEvent('request_failed', { source: 'favorites' });
  }
}
