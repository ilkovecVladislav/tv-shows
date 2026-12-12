/** Одно действие пользователя в истории визита. */
export interface AnalyticsVisitEvent {
  /** «14:32:05» */
  time: string;
  /** «Перешёл на страницу /favorites» */
  description: string;
}

/** Один визит: события одной загрузки страницы. */
export interface AnalyticsVisit {
  id: string;
  /** «7 декабря, 14:32» — время начала визита */
  title: string;
  /** «Chrome 131, Windows · 1280x720 · 4 мин 12 с» */
  meta: string;
  events: readonly AnalyticsVisitEvent[];
}

export interface VisitTimelineProps {
  /** от новых визитов к старым */
  visits: readonly AnalyticsVisit[];
}
