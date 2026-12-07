import { useState } from 'react';
import { useFeatureFlags } from '../../../../lib/FeatureFlags';
import { useFavoritesStore } from '../../../../store/favorites';
import { useSessionStore } from '../../../../store/session';
import type { ShowCardProps, ShowCardViewModel } from '../types';
import { initialsOf, trimSummary } from '../utils';
import { addFavorite } from './tasks/addFavorite';
import { removeFavorite } from './tasks/removeFavorite';

export function usePresenter({ show }: ShowCardProps): ShowCardViewModel {
  const isFavorite = useFavoritesStore((state) => state.shows.some((item) => item.id === show.id));
  const canFavorite = useSessionStore((state) => state.user !== null);
  const flags = useFeatureFlags();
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

  // какие элементы карточки показывать, решают фича-флаги сервера: выключенный флаг убирает элемент
  return {
    show,
    initials: initialsOf(show.name),
    variant: show.id % 5,
    year: show.year ?? '—',
    rating: flags.showCardRating && show.rating !== null ? show.rating.toFixed(1) : null,
    genres: flags.showCardGenres ? show.genres.join(' · ') : '',
    summary: flags.showCardSummary ? trimSummary(show.summary) : null,
    isFavorite,
    canFavorite,
    isFavoritePending,
    favoriteError,
    onToggleFavorite,
  };
}
