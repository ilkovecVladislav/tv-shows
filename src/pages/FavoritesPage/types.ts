import type { Show } from '../../types/show';

/** Что показать на странице: ровно одно состояние из списка. */
export type FavoritesState =
  | { kind: 'guest' }
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'empty' }
  | { kind: 'list'; shows: readonly Show[] };

export type FavoritesPageViewModel = {
  state: FavoritesState;
  onRetry: () => void;
};
