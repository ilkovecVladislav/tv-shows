/** Действующее лицо в списке: готовые к показу строки. */
export interface AnalyticsActorRow {
  /** «12 событий · 3 визита» */
  activity: string;
  /** «7 декабря, 14:32» — последнее действие */
  lastSeenAt: string;
  /** адрес страницы истории */
  historyPath: string;
}

export interface AnalyticsUserRow extends AnalyticsActorRow {
  email: string;
}

export interface AnalyticsActionRow {
  label: string;
  count: number;
}

/** Что показать на странице: ровно одно состояние из списка. */
export type AnalyticsPageState =
  | { kind: 'guest' }
  | { kind: 'forbidden' }
  | { kind: 'loading' }
  | { kind: 'error' }
  | { kind: 'empty' }
  | {
      kind: 'ready';
      /** «37 событий · 2 пользователя · 5 визитов гостей» */
      summary: string;
      anonymous: AnalyticsActorRow | null;
      topActions: readonly AnalyticsActionRow[];
      users: readonly AnalyticsUserRow[];
    };

export type AnalyticsPageViewModel = {
  state: AnalyticsPageState;
  onRetry: () => void;
};
