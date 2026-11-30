import type { ColorScheme } from '../../../hooks/useSystemColorScheme';
import type { ThemePreference } from '../../../store/theme';

/**
 * Выбор после клика: переключаемся на схему, противоположную показанной.
 * Если она совпадает с системной, ограничение не нужно — возвращаемся к «система».
 */
export function nextThemePreference(scheme: ColorScheme, systemScheme: ColorScheme): ThemePreference {
  const target: ColorScheme = scheme === 'dark' ? 'light' : 'dark';
  return target === systemScheme ? 'system' : target;
}
