/** Значение параметра события: примитив, чтобы пакет оставался плоским и маленьким. */
export type AnalyticsParamValue = string | number | boolean | null;

/** Параметры каждого события: имя события → что именно произошло. */
export interface AnalyticsEventParams {
  session_start: { referrer: string | null };
  session_end: { durationMs: number };
  page_view: { from: string | null };
  search: { query: string };
  search_empty: { query: string; genre: string | null };
  genre_select: { genre: string | null };
  page_change: { from: number; to: number };
  favorite_add: { showId: number; title: string };
  favorite_remove: { showId: number; title: string };
  login_submit: { email: string };
  login_success: { email: string };
  logout_click: Record<string, never>;
  theme_change: { from: 'light' | 'dark'; to: 'light' | 'dark' };
  cta_click: { cta: 'favorites_login' | 'favorites_find_show' };
  retry_click: { target: 'search' | 'favorites' };
  request_failed: {
    source: 'search' | 'favorites' | 'favorite' | 'login' | 'logout' | 'session';
    /** для избранного — какое действие не удалось */
    action?: 'add' | 'remove';
  };
  js_error: { message: string };
}

export type AnalyticsEventName = keyof AnalyticsEventParams;

/**
 * Категория события: объединяет однотипные действия для фильтра и подписи в
 * истории. «other» — незнакомое имя: каталог клиента может быть старше событий.
 */
export type AnalyticsEventCategory = 'session' | 'navigation' | 'search' | 'favorites' | 'auth' | 'interface' | 'errors' | 'other';

export type AnalyticsParams = Record<string, AnalyticsParamValue>;

/** Событие, которое клиент отправляет на сервер. */
export interface AnalyticsEvent {
  name: AnalyticsEventName;
  /** время действия на клиенте, мс от эпохи */
  timestamp: number;
  /** страница, на которой произошло действие */
  path: string;
  params: AnalyticsParams;
  /** кто выполнил действие в момент события: null — гость */
  email: string | null;
  /** один визит = одна загрузка страницы */
  sessionId: string;
}

/** Пакет событий за одно отправление; размер окна общий — он один у вкладки. */
export interface AnalyticsBatch {
  events: AnalyticsEvent[];
  viewport: string;
}

/** Событие, которое сервер отдаёт в истории. */
export type AnalyticsRecord = Omit<AnalyticsEvent, 'name'> & {
  /** сервер принимает любое имя: каталог клиента может быть старше событий */
  name: string;
  userAgent: string;
  viewport: string;
};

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

/** Пользователь в сводке: email известен — null бывает только у группы гостей. */
export interface AnalyticsUser extends Omit<AnalyticsActor, 'email'> {
  email: string;
}

export interface AnalyticsOverview {
  summary: {
    eventCount: number;
    /** сколько раз произошло каждое действие, по его имени */
    eventsByName: Record<string, number>;
  };
  /** от недавних к старым */
  users: AnalyticsUser[];
  /** null, пока гости ничего не делали */
  anonymous: AnalyticsActor | null;
}

export interface AnalyticsHistory {
  /** от новых к старым */
  events: AnalyticsRecord[];
  /** сколько всего событий у действующего лица, включая не попавшие в выдачу */
  total: number;
}
