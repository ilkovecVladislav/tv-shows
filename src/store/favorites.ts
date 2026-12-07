import { create } from 'zustand';
import type { Show } from '../types/show';

export type FavoritesStatus = 'idle' | 'loading' | 'success' | 'error';

/** Избранное текущего пользователя — единый источник для карточек и страницы избранного. */
export const useFavoritesStore = create<{
  shows: Show[];
  status: FavoritesStatus;
}>(() => ({
  shows: [],
  status: 'idle'
}));
