import { useEffect, useState } from 'react';
import { trackEvent } from '../../../lib/Analytics';
import type { ShowsPageViewModel } from '../types';
import { useShowSearch } from './useShowSearch';

export function usePresenter(): ShowsPageViewModel {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  // фильтр по жанру и пагинация живут на сервере: смена жанра или страницы — новый запрос
  const search = useShowSearch({ query, genre, page });
  const { result } = search;

  // одно событие на устоявшийся запрос, а не на каждый символ: поиск идёт с debounce
  useEffect(() => {
    if (search.searchedQuery !== '') trackEvent('search', { query: search.searchedQuery });
  }, [search.searchedQuery]);

  const handleGenreSelect = (next: string | null) => {
    const selected = next !== null && next === genre ? null : next;
    trackEvent('genre_select', { genre: selected });
    setGenre(selected);
    setPage(1);
  };

  const handlePageChange = (next: number) => {
    trackEvent('page_change', { from: result.page, to: next });
    setPage(next);
  };

  const handleRetry = () => {
    trackEvent('retry_click', { target: 'search' });
    search.retry();
  };

  return {
    query,
    onQueryChange: setQuery,
    onSubmit: search.flush,
    status: search.status,
    isBusy: search.status === 'loading' || search.isRefreshing,
    isRefreshing: search.isRefreshing,
    searchedQuery: search.searchedQuery,
    totalFound: result.totalFound,
    shownCount: result.shownCount,
    genres: result.genres,
    activeGenre: result.genre,
    shows: result.shows,
    currentPage: result.page,
    totalPages: result.totalPages,
    onPageChange: handlePageChange,
    onRetry: handleRetry,
    onGenreSelect: handleGenreSelect,
  };
}
