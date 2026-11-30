import type { Show } from '../types/show';
import { getNumber, getString, isRecord, toStrings } from './json';

/** Валидирует сериал из ответа нашего API; невалидный элемент превращается в null. */
export function toShow(raw: unknown): Show | null {
  if (!isRecord(raw)) return null;
  const id = getNumber(raw.id);
  if (id === null) return null;

  return {
    id,
    name: getString(raw.name) ?? 'Без названия',
    genres: toStrings(raw.genres),
    year: getString(raw.year),
    rating: getNumber(raw.rating),
    image: getString(raw.image),
    summary: getString(raw.summary),
  };
}
