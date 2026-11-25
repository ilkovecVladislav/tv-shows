import type { Show } from './types.ts';

/**
 * Данные в памяти процесса: живут до перезапуска сервера. База данных
 * сознательно не используется.
 */

/** Токен из сессионной cookie → email пользователя. */
export const sessions: Record<string, string> = {};

/** Email → id сериалов в порядке добавления. */
export const favorites: Record<string, Set<number>> = {};

// shortcut: knownShows не вытесняется; заменить на запрос к TVmaze по id, если уникальных сериалов станет много
/** Сериалы, которые сервер уже отдавал: по id восстанавливается список избранного. */
export const knownShows: Record<number, Show> = {};
