import type { AnalyticsEvent, FeatureFlags, Show } from './types.ts';

/**
 * Данные в памяти процесса: живут до перезапуска сервера. База данных
 * сознательно не используется.
 */

/** Токен из сессионной cookie → email пользователя. */
export const sessions: Record<string, string> = {};

/** Email → id сериалов в порядке добавления. */
export const favorites: Record<string, Set<number>> = {};

// вход по любому email без пароля: права администратора — это просто email из списка
/** Email администраторов: ADMIN_EMAILS через запятую, без переменной — демо-админ. */
export const adminEmails: ReadonlySet<string> = new Set(
  (process.env.ADMIN_EMAILS ?? 'admin@example.com')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email !== ''),
);

// shortcut: knownShows не вытесняется; заменить на запрос к TVmaze по id, если уникальных сериалов станет много
/** Сериалы, которые сервер уже отдавал: по id восстанавливается список избранного. */
export const knownShows: Record<number, Show> = {};

/** Значения фича-флагов: меняются через API и рассылаются в /api/feature-flags/stream. */
export const featureFlags: FeatureFlags = {
  showCardGenres: true,
  showCardRating: true,
  showCardSummary: true,
};

/** События аналитики всех пользователей, от старых к новым; живут до перезапуска сервера. */
export const analyticsEvents: AnalyticsEvent[] = [];
