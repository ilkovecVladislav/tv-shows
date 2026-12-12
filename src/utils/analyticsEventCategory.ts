import type { AnalyticsEventCategory, AnalyticsEventName } from '../types/analytics';

const CATEGORIES: Record<AnalyticsEventName, AnalyticsEventCategory> = {
  session_start: 'session',
  session_end: 'session',
  page_view: 'navigation',
  cta_click: 'navigation',
  search: 'search',
  search_empty: 'search',
  genre_select: 'search',
  page_change: 'search',
  favorite_add: 'favorites',
  favorite_remove: 'favorites',
  login_submit: 'auth',
  login_success: 'auth',
  logout_click: 'auth',
  theme_change: 'interface',
  retry_click: 'interface',
  request_failed: 'errors',
  js_error: 'errors',
};
const CATEGORY_BY_NAME = new Map<string, AnalyticsEventCategory>(Object.entries(CATEGORIES));

/** Категория события по имени; незнакомое имя — «other». */
export function categorizeAnalyticsEvent(name: string): AnalyticsEventCategory {
  return CATEGORY_BY_NAME.get(name) ?? 'other';
}
