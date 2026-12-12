import { useState } from 'react';
import { trackEvent } from '../../../../lib/Analytics';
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
    const removing = isFavorite;
    trackEvent(removing ? 'favorite_remove' : 'favorite_add', { showId: show.id, title: show.name });
    setIsFavoritePending(true);
    setFavoriteError(null);
    try {
      if (removing) await removeFavorite(show.id);
      else await addFavorite(show);
    } catch {
      setFavoriteError('Не удалось обновить избранное');
      trackEvent('request_failed', { source: 'favorite', action: removing ? 'remove' : 'add' });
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
