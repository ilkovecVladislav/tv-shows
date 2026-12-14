/** Сериал в виде, в котором его отдаёт API. */
export interface Show {
  id: number;
  name: string;
  genres: string[];
  year: string | null;
  rating: number | null;
  image: string | null;
  summary: string | null;
}

/** Что клиент запрашивает у API: поисковый запрос, жанр и страница. */
export interface ShowSearchParams {
  query: string;
  genre: string | null;
  page: number;
}

/** Одна страница выдачи и метаданные, по которым строится интерфейс. */
export interface ShowSearchResult {
  shows: Show[];
  /** жанры всей выдачи — из них клиент рисует чипы фильтра */
  genres: string[];
  /** жанр, который сервер реально применил как фильтр */
  genre: string | null;
  /** сколько всего сериалов нашлось */
  totalFound: number;
  /** сколько из них осталось после фильтра по жанру */
  shownCount: number;
  page: number;
  totalPages: number;
}

/** Фича-флаги карточки сериала: имя флага → показывать ли элемент карточки. */
export type FeatureFlagName = 'showCardGenres' | 'showCardRating' | 'showCardSummary';

export type FeatureFlags = Record<FeatureFlagName, boolean>;

/** Значение параметра события аналитики: примитив, который клиент прислал вместе с действием. */
export type AnalyticsParamValue = string | number | boolean | null;

/** Событие аналитики: что сделал пользователь; email === null — гость. */
export interface AnalyticsEvent {
  /** имя действия: page_view, search, favorite_add… */
  name: string;
  /** время действия на клиенте, мс от эпохи */
  timestamp: number;
  /** страница, на которой произошло действие */
  path: string;
  params: Record<string, AnalyticsParamValue>;
  email: string | null;
  /** один визит = одна загрузка страницы; действиям одной вкладки общий */
  sessionId: string;
  /** User-Agent браузера — общий у событий одного пакета */
  userAgent: string;
  /** размер окна клиента («1280x720») — общий у событий одного пакета */
  viewport: string;
}

/** Событие, как его присылает клиент: без данных самого запроса, их добавляет сервер. */
export type AnalyticsEventInput = Omit<AnalyticsEvent, 'userAgent' | 'viewport'>;

/** Пакет событий после валидации. */
export interface AnalyticsBatch {
  events: AnalyticsEventInput[];
  viewport: string;
}

/** Счётчики одного действующего лица: пользователя или всех гостей вместе. */
export interface AnalyticsActor {
  /** null — общая группа гостей */
  email: string | null;
  eventCount: number;
  /** число визитов — разных sessionId */
  visitCount: number;
  firstEventAt: number;
  lastEventAt: number;
}

export interface AnalyticsOverview {
  summary: {
    eventCount: number;
    /** сколько раз произошло каждое действие, по его имени */
    eventsByName: Record<string, number>;
  };
  /** от недавних к старым */
  users: AnalyticsActor[];
  /** null, пока гости ничего не делали */
  anonymous: AnalyticsActor | null;
}
