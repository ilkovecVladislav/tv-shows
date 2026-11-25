import { fetchRemoveFavorite } from '../../../../../api/favorites';
import { useFavoritesStore } from '../../../../../store/favorites';

/** Удаляет сериал из избранного на сервере и только затем — из стора. */
export async function removeFavorite(showId: number): Promise<void> {
  await fetchRemoveFavorite(showId);
  useFavoritesStore.setState((state) => ({
    shows: state.shows.filter((show) => show.id !== showId),
  }));
}
