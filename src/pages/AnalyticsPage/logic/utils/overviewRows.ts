import type { AnalyticsActor, AnalyticsOverview } from '../../../../types/analytics';
import { formatRuDateTime } from '../../../../utils/ruDateTime';
import { pluralizeRu } from '../../../../utils/pluralizeRu';
import type { AnalyticsActionRow, AnalyticsActorRow, AnalyticsUserRow } from '../../types';

const HISTORY_PATH = '/analytics/history';

// короткие названия действий для списка «Популярные действия»
const TITLES: Record<string, string> = {
  session_start: 'Открытия сайта',
  session_end: 'Завершения визитов',
  page_view: 'Просмотры страниц',
  search: 'Поиски',
  search_empty: 'Пустые поиски',
  genre_select: 'Выборы жанра',
  page_change: 'Страницы выдачи',
  favorite_add: 'Добавления в избранное',
  favorite_remove: 'Удаления из избранного',
  login_submit: 'Попытки входа',
  login_success: 'Входы',
  logout_click: 'Выходы из аккаунта',
  theme_change: 'Переключения темы',
  cta_click: 'Переходы по ссылкам',
  retry_click: 'Повторные попытки',
  request_failed: 'Ошибки запросов',
  js_error: 'Сбои приложения',
};

export function buildSummary(overview: AnalyticsOverview): string {
  const events = pluralizeRu(overview.summary.eventCount, ['событие', 'события', 'событий']);
  const users = pluralizeRu(overview.users.length, ['пользователь', 'пользователя', 'пользователей']);
  const visits =
    overview.anonymous === null ? null : pluralizeRu(overview.anonymous.visitCount, ['визит', 'визита', 'визитов']);
  return visits === null ? `${events} · ${users}` : `${events} · ${users} · ${visits} гостей`;
}

export function buildAnonymous(overview: AnalyticsOverview): AnalyticsActorRow | null {
  if (overview.anonymous === null) return null;
  return {
    activity: buildActivity(overview.anonymous),
    lastSeenAt: formatRuDateTime(overview.anonymous.lastEventAt),
    historyPath: HISTORY_PATH,
  };
}

export function buildUserRows(overview: AnalyticsOverview): AnalyticsUserRow[] {
  return overview.users.map((user) => ({
    email: user.email,
    activity: buildActivity(user),
    lastSeenAt: formatRuDateTime(user.lastEventAt),
    historyPath: `${HISTORY_PATH}?user=${encodeURIComponent(user.email)}`,
  }));
}

/** Топ-8 действий по счётчику; незнакомое имя показывается как есть. */
export function buildTopActions(overview: AnalyticsOverview): AnalyticsActionRow[] {
  return Object.entries(overview.summary.eventsByName)
    .sort((first, second) => second[1] - first[1])
    .slice(0, 8)
    .map(([name, count]) => ({ label: TITLES[name] ?? name, count }));
}

function buildActivity(actor: AnalyticsActor): string {
  const events = pluralizeRu(actor.eventCount, ['событие', 'события', 'событий']);
  const visits = pluralizeRu(actor.visitCount, ['визит', 'визита', 'визитов']);
  return `${events} · ${visits}`;
}
