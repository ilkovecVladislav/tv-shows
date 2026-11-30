import { fetchAddFavorite } from '../../../../../api/favorites';
import { useFavoritesStore } from '../../../../../store/favorites';
import type { Show } from '../../../../../types/show';

/** Добавляет сериал в избранное на сервере и только затем — в стор. */
export async function addFavorite(show: Show): Promise<void> {
  await fetchAddFavorite(show.id);
  useFavoritesStore.setState((state) => ({ shows: [...state.shows, show] }));
}
