import { THEME_STORAGE_KEY, useThemeStore } from '../../../../../store/theme';
import type { ThemePreference } from '../../../../../store/theme';

function colorSchemeHint(preference: ThemePreference): string {
  return preference === 'system' ? 'light dark' : preference;
}

/**
 * Запоминает выбор темы: обновляет стор, localStorage и подсказку color-scheme,
 * по которой браузер красит холст и полосу прокрутки.
 */
export function setThemePreference(preference: ThemePreference): void {
  useThemeStore.setState({ preference });

  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta !== null) {
    meta.setAttribute('content', colorSchemeHint(preference));
  }

  try {
    if (preference === 'system') {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      localStorage.setItem(THEME_STORAGE_KEY, preference);
    }
  } catch {
    // хранилище недоступно: тема применяется, но не запомнится
  }
}
