import { isHTTPError } from 'ky';
import type { AnalyticsBatch } from '../types/analytics';
import { apiClient } from './client';

/**
 * Отправляет пакет событий аналитики. keepalive даёт запросу долететь, когда
 * страница закрывается, а низкий приоритет не отнимает сеть у запросов
 * пользователя. Повторы отключены: пакет не идемпотентный, и его возвращает в
 * очередь сама аналитика. Ответ 4xx означает, что сервер отверг пакет, —
 * повторять бессмысленно, поэтому такая ошибка не бросается.
 */
export async function sendEvents(batch: AnalyticsBatch): Promise<void> {
  try {
    await apiClient.post('analytics/events', { json: batch, keepalive: true, priority: 'low', retry: { limit: 0 } });
  } catch (error) {
    if (!(isHTTPError(error) && error.response.status < 500)) throw error;
  }
}

export function fetchAnalyticsOverview(signal?: AbortSignal): Promise<unknown> {
  return apiClient.get('analytics/overview', { signal }).json();
}

/** История пользователя; без email — общая история гостей. */
export function fetchAnalyticsHistory(user: string | null, signal?: AbortSignal): Promise<unknown> {
  return apiClient.get('analytics/history', { signal, searchParams: { user: user ?? undefined } }).json();
}
