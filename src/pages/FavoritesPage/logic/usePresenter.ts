import { trackEvent } from '../../../lib/Analytics';
import { useFavoritesStore } from '../../../store/favorites';
import { useSessionStore } from '../../../store/session';
import { loadFavorites } from '../../../tasks/loadFavorites';
import type { FavoritesPageViewModel, FavoritesState } from '../types';

export function usePresenter(): FavoritesPageViewModel {
  const isGuest = useSessionStore((state) => state.user === null);
  const status = useFavoritesStore((state) => state.status);
  const shows = useFavoritesStore((state) => state.shows);

  // список загружают задачи restoreSession и login — страница только читает стор;
  // idle у вошедшего пользователя не показывается, поэтому считается загрузкой
  let state: FavoritesState;
  if (isGuest) state = { kind: 'guest' };
  else if (status !== 'success') state = { kind: status === 'error' ? 'error' : 'loading' };
  else state = shows.length === 0 ? { kind: 'empty' } : { kind: 'list', shows };

  const handleRetry = () => {
    trackEvent('retry_click', { target: 'favorites' });
    void loadFavorites();
  };

  return {
    state,
    onRetry: handleRetry,
    onLoginClick: () => trackEvent('cta_click', { cta: 'favorites_login' }),
    onFindShowClick: () => trackEvent('cta_click', { cta: 'favorites_find_show' }),
  };
}
