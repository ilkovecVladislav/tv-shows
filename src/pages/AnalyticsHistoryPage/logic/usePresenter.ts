import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { AnalyticsHistory } from '../../../types/analytics';
import { useSessionStore } from '../../../store/session';
import { pluralizeRu } from '../../../utils/pluralizeRu';
import type { AnalyticsFilterChip, AnalyticsHistoryPageViewModel, AnalyticsHistoryState } from '../types';
import { loadAnalyticsHistory } from './tasks/loadAnalyticsHistory';
import { buildTimelineVisits } from './utils/timelineVisits';

/** Как часто страница перечитывает историю, пока открыта. */
const POLL_INTERVAL_MS = 5000;

const FILTERS: readonly AnalyticsFilterChip[] = [
  { value: 'all', label: 'Все' },
  { value: 'navigation', label: 'Навигация' },
  { value: 'search', label: 'Поиск' },
  { value: 'favorites', label: 'Избранное' },
  { value: 'auth', label: 'Вход' },
  { value: 'interface', label: 'Интерфейс' },
  { value: 'errors', label: 'Ошибки' },
  { value: 'session', label: 'Сессия' },
];

export function usePresenter(): AnalyticsHistoryPageViewModel {
  const user = useSessionStore((state) => state.user);
  // email берётся из адреса страницы: без параметра — история гостей
  const [searchParams] = useSearchParams();
  const historyUser = searchParams.get('user');

  const [filter, setFilter] = useState<AnalyticsFilterChip['value']>('all');
  const [history, setHistory] = useState<AnalyticsHistory | null>(null);
  const [status, setStatus] = useState<'loading' | 'error' | 'success'>('loading');
  const [attempt, setAttempt] = useState(0);

  // история обновляется опросом: следующий запрос уходит через 5 секунд после ответа
  useEffect(() => {
    if (user?.isAdmin !== true) return;

    const controller = new AbortController();
    let pollId: number | undefined;
    loadAnalyticsHistory(historyUser, controller.signal)
      .then((next) => {
        if (controller.signal.aborted) return;
        setHistory(next);
        setStatus('success');
      })
      .catch(() => {
        // старые события остаются на экране — следующий опрос может пройти успешно
        if (!controller.signal.aborted) setStatus('error');
      })
      .finally(() => {
        if (controller.signal.aborted) return;
        pollId = window.setTimeout(() => setAttempt((count) => count + 1), POLL_INTERVAL_MS);
      });

    return () => {
      controller.abort();
      window.clearTimeout(pollId);
    };
  }, [user?.isAdmin, historyUser, attempt]);

  const onRetry = () => setAttempt((count) => count + 1);

  let state: AnalyticsHistoryState;
  if (user === null) state = { kind: 'guest' };
  else if (!user.isAdmin) state = { kind: 'forbidden' };
  else if (history === null) state = status === 'error' ? { kind: 'error' } : { kind: 'loading' };
  else if (history.total === 0) state = { kind: 'empty' };
  else {
    state = {
      kind: 'ready',
      title: historyUser ?? 'Анонимные пользователи',
      note:
        history.events.length < history.total
          ? `Показаны последние ${history.events.length} из ${pluralizeRu(history.total, [
              'события',
              'событий',
              'событий',
            ])}`
          : null,
      visits: buildTimelineVisits(history.events, filter),
    };
  }

  return { state, filters: FILTERS, activeFilter: filter, onFilterChange: setFilter, onRetry };
}
