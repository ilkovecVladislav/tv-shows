import { favorites, knownShows } from '../store.ts';
import type { Show } from '../types.ts';

/** Избранное пользователя в порядке добавления. */
export function listFavorites(email: string): Show[] {
  return [...(favorites[email] ?? [])].map((id) => knownShows[id]);
}
