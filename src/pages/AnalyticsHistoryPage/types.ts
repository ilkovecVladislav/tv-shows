import type { AnalyticsEventCategory } from '../../types/analytics';
import type { AnalyticsVisit } from './VisitTimeline';

export interface AnalyticsFilterChip {
  value: AnalyticsEventCategory | 'all';
  label: string;
}

/** Что показать на странице: ровно одно состояние из списка. */
export type AnalyticsHistoryState =
  | { kind: 'guest' }
  | { kind: 'forbidden' }
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'empty' }
  | {
      kind: 'ready';
      /** email пользователя или «Анонимные пользователи» */
      title: string;
      /** «показаны последние 200 из 240 событий» — когда выдача обрезана */
      note: string | null;
      visits: readonly AnalyticsVisit[];
    };

export type AnalyticsHistoryPageViewModel = {
  state: AnalyticsHistoryState;
  filters: readonly AnalyticsFilterChip[];
  activeFilter: AnalyticsFilterChip['value'];
  onFilterChange: (value: AnalyticsFilterChip['value']) => void;
  onRetry: () => void;
};
