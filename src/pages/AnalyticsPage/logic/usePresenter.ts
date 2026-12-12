import { useEffect, useState } from 'react';
import type { AnalyticsOverview } from '../../../types/analytics';
import { useSessionStore } from '../../../store/session';
import type { AnalyticsPageState, AnalyticsPageViewModel } from '../types';
import { loadAnalyticsOverview } from './tasks/loadAnalyticsOverview';
import { buildAnonymous, buildSummary, buildTopActions, buildUserRows } from './utils/overviewRows';

/** Как часто страница перечитывает сводку, пока открыта. */
const POLL_INTERVAL_MS = 5000;

export function usePresenter(): AnalyticsPageViewModel {
  const user = useSessionStore((state) => state.user);
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [status, setStatus] = useState<'loading' | 'error' | 'success'>('loading');
  const [attempt, setAttempt] = useState(0);

  // сводка обновляется опросом: следующий запрос уходит через 5 секунд после ответа
  useEffect(() => {
    if (user?.isAdmin !== true) return;

    const controller = new AbortController();
    let pollId: number | undefined;
    loadAnalyticsOverview(controller.signal)
      .then((next) => {
        if (controller.signal.aborted) return;
        setOverview(next);
        setStatus('success');
      })
      .catch(() => {
        // старые данные остаются на экране — следующий опрос может пройти успешно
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
  }, [user?.isAdmin, attempt]);

  const onRetry = () => setAttempt((count) => count + 1);

  let state: AnalyticsPageState;
  if (user === null) state = { kind: 'guest' };
  else if (!user.isAdmin) state = { kind: 'forbidden' };
  else if (overview === null) state = status === 'error' ? { kind: 'error' } : { kind: 'loading' };
  else if (overview.summary.eventCount === 0) state = { kind: 'empty' };
  else {
    state = {
      kind: 'ready',
      summary: buildSummary(overview),
      anonymous: buildAnonymous(overview),
      topActions: buildTopActions(overview),
      users: buildUserRows(overview),
    };
  }

  return { state, onRetry };
}
