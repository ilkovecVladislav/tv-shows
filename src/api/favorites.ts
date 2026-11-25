import { apiClient } from './client';

/**
 * Низкоуровневая абстракция эндпоинтов избранного: только транспорт, без
 * валидации. Добавление идемпотентно, поэтому PUT; без сессии сервер отвечает 401.
 */
export async function fetchFavorites(): Promise<unknown> {
  return apiClient.get('favorites').json();
}

export async function fetchAddFavorite(showId: number): Promise<void> {
  await apiClient.put(`favorites/${showId}`);
}

export async function fetchRemoveFavorite(showId: number): Promise<void> {
  await apiClient.delete(`favorites/${showId}`);
}
