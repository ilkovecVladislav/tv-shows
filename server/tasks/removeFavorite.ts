import { favorites } from '../store.ts';

export function removeFavorite(email: string, showId: number): void {
  favorites[email]?.delete(showId);
}
