import type { Show } from '../../types/show';

export type SearchStatus = 'idle' | 'loading' | 'success' | 'error';

export type ShowsPageViewModel = {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  status: SearchStatus;
  /** loading или isRefreshing — контент помечается aria-busy */
  isBusy: boolean;
  /** грузится новая страница или жанр, пока показан предыдущий результат того же запроса */
  isRefreshing: boolean;
  searchedQuery: string;
  totalFound: number;
  shownCount: number;
  genres: readonly string[];
  /** жанр, который сервер реально применил как фильтр */
  activeGenre: string | null;
  shows: readonly Show[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onRetry: () => void;
  onGenreSelect: (genre: string | null) => void;
};
