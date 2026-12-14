import type { User } from '../../types/user';

/** Что приложение передаёт аналитике при старте. */
export interface AnalyticsOptions {
  /** кто сейчас вошёл: null — гость. Стор читает приложение — lib от него не зависит */
  getUser: () => User | null;
}
