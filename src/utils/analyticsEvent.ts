import type { AnalyticsEventName, AnalyticsParamValue, AnalyticsRecord } from '../types/analytics';
import { formatDurationRu } from './formatDurationRu';
import { getNumber, getString, isRecord } from './json';

const FAILURES: Record<string, string> = {
  search: 'не загрузились результаты поиска',
  favorites: 'не загрузилось избранное',
  login: 'не удалось войти',
  logout: 'не удалось выйти',
  session: 'не удалось восстановить сессию',
};

// описания читают параметры как есть: событие пришло с сервера и может не совпадать с каталогом
const DESCRIPTIONS: Record<AnalyticsEventName, (event: Pick<AnalyticsRecord, 'path' | 'params'>) => string> = {
  session_start: ({ params }) => {
    const referrer = getString(params.referrer);
    return referrer === null ? 'Открыл сайт — прямой заход' : `Открыл сайт — перешёл с ${readHost(referrer)}`;
  },
  session_end: ({ params }) => `Завершил визит · ${formatDurationRu(getNumber(params.durationMs) ?? 0)}`,
  page_view: ({ path, params }) => {
    const from = getString(params.from);
    return from === null ? `Открыл страницу ${path}` : `Перешёл на страницу ${path} (со страницы ${from})`;
  },
  search: ({ params }) => `Выполнил поиск: «${getString(params.query) ?? '—'}»`,
  search_empty: ({ params }) => {
    const genre = getString(params.genre);
    return `Ничего не нашёл: «${getString(params.query) ?? '—'}»${genre === null ? '' : ` (жанр: ${genre})`}`;
  },
  genre_select: ({ params }) => {
    const genre = getString(params.genre);
    return genre === null ? 'Сбросил фильтр по жанру' : `Выбрал жанр: ${genre}`;
  },
  page_change: ({ params }) => `Перешёл на страницу ${getNumber(params.to) ?? '—'} (с ${getNumber(params.from) ?? '—'})`,
  favorite_add: ({ params }) => `Добавил в избранное: ${getString(params.title) ?? '—'}`,
  favorite_remove: ({ params }) => `Убрал из избранного: ${getString(params.title) ?? '—'}`,
  login_submit: ({ params }) => `Отправил форму входа: ${getString(params.email) ?? '—'}`,
  login_success: ({ params }) => `Выполнил вход: ${getString(params.email) ?? '—'}`,
  logout_click: () => 'Вышел из аккаунта',
  theme_change: ({ params }) => `Переключил тему: ${schemeName(params.from)} → ${schemeName(params.to)}`,
  cta_click: ({ params }) =>
    params.cta === 'favorites_login' ? 'Нажал «Войти» на странице избранного' : 'Нажал «Найти сериал» в пустом избранном',
  retry_click: ({ params }) => `Нажал «Повторить» (${params.target === 'search' ? 'поиск' : 'избранное'})`,
  request_failed: ({ params }) => {
    if (params.source === 'favorite') {
      return params.action === 'remove' ? 'Не удалось убрать из избранного' : 'Не удалось добавить в избранное';
    }
    return `Ошибка: ${FAILURES[String(params.source)] ?? 'что-то пошло не так'}`;
  },
  js_error: ({ params }) => `Сбой в приложении: ${getString(params.message) ?? 'неизвестная'}`,
};
const DESCRIPTION_BY_NAME = new Map(Object.entries(DESCRIPTIONS));

/** Что сделал пользователь, одной фразой; незнакомое событие показывается своим именем. */
export function describeAnalyticsEvent(event: Pick<AnalyticsRecord, 'name' | 'path' | 'params'>): string {
  return DESCRIPTION_BY_NAME.get(event.name)?.(event) ?? event.name;
}

/** Событие из ответа API; неверный формат — null. */
export function toAnalyticsRecord(raw: unknown): AnalyticsRecord | null {
  if (!isRecord(raw)) return null;

  const timestamp = getNumber(raw.timestamp);
  if (
    timestamp === null ||
    typeof raw.name !== 'string' ||
    typeof raw.path !== 'string' ||
    typeof raw.sessionId !== 'string' ||
    typeof raw.userAgent !== 'string' ||
    typeof raw.viewport !== 'string' ||
    !isRecord(raw.params) ||
    (raw.email !== null && typeof raw.email !== 'string')
  ) {
    return null;
  }

  const params: [string, AnalyticsParamValue][] = [];
  for (const [key, value] of Object.entries(raw.params)) {
    if (!isParamValue(value)) return null;
    params.push([key, value]);
  }

  return {
    name: raw.name,
    timestamp,
    path: raw.path,
    params: Object.fromEntries(params),
    email: raw.email,
    sessionId: raw.sessionId,
    userAgent: raw.userAgent,
    viewport: raw.viewport,
  };
}

function isParamValue(value: unknown): value is AnalyticsParamValue {
  return typeof value === 'string' || typeof value === 'boolean' || value === null || getNumber(value) !== null;
}

function schemeName(value: unknown): string {
  return value === 'dark' ? 'тёмная' : 'светлая';
}

function readHost(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url; // не похоже на адрес — показываем как есть
  }
}
