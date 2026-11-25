import { favorites, knownShows } from '../store.ts';

/** Возвращает false, если сервер ещё не отдавал такой сериал клиенту. */
export function addFavorite(email: string, showId: number): boolean {
  if (knownShows[showId] === undefined) return false;

  (favorites[email] ??= new Set()).add(showId);
  return true;
}
