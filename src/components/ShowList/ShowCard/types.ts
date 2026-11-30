import type { Show } from '../../../types/show';

export interface ShowCardProps {
  show: Show;
}

export type ShowCardViewModel = {
  show: Show;
  initials: string;
  variant: number;
  year: string;
  rating: string | null;
  genres: string;
  summary: string | null;
  isFavorite: boolean;
  /** гостю кнопка избранного недоступна */
  canFavorite: boolean;
  /** добавление или удаление ещё выполняется на сервере */
  isFavoritePending: boolean;
  favoriteError: string | null;
  onToggleFavorite: () => void;
};
