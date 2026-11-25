import { useState } from 'react';
import { useFavoritesStore } from '../../../../store/favorites';
import { useSessionStore } from '../../../../store/session';
import type { ShowCardProps, ShowCardViewModel } from '../types';
import { initialsOf, trimSummary } from '../utils';
import { addFavorite } from './tasks/addFavorite';
import { removeFavorite } from './tasks/removeFavorite';

export function usePresenter({ show }: ShowCardProps): ShowCardViewModel {
  const isFavorite = useFavoritesStore((state) => state.shows.some((item) => item.id === show.id));
  const canFavorite = useSessionStore((state) => state.user !== null);
  const [isFavoritePending, setIsFavoritePending] = useState(false);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  const onToggleFavorite = async () => {
    setIsFavoritePending(true);
    setFavoriteError(null);
    try {
      if (isFavorite) await removeFavorite(show.id);
      else await addFavorite(show);
    } catch {
      setFavoriteError('Не удалось обновить избранное');
    } finally {
      setIsFavoritePending(false);
    }
  };

  return {
    show,
    initials: initialsOf(show.name),
    variant: show.id % 5,
    year: show.year ?? '—',
    rating: show.rating !== null ? show.rating.toFixed(1) : null,
    genres: show.genres.join(' · '),
    summary: trimSummary(show.summary),
    isFavorite,
    canFavorite,
    isFavoritePending,
    favoriteError,
    onToggleFavorite,
  };
}
