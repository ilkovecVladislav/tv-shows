/**
 * Каталог фича-флагов карточки сериала: имя → показывать ли элемент карточки.
 * Новый флаг — строка в объединении и значение по умолчанию здесь; те же имена
 * и дефолты заведены на сервере в server/store.ts.
 */
export type FeatureFlagName = 'showCardGenres' | 'showCardRating' | 'showCardSummary';

export type FeatureFlags = Record<FeatureFlagName, boolean>;

/** Значения до первого сообщения сервера и на случай, когда API недоступен. */
export const DEFAULT_FEATURE_FLAGS: FeatureFlags = {
  showCardGenres: true,
  showCardRating: true,
  showCardSummary: true,
};
