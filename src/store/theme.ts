import { create } from 'zustand';

export type ThemePreference = 'system' | 'light' | 'dark';

/** Ключ localStorage; тот же ключ читает скрипт в index.html до загрузки приложения. */
export const THEME_STORAGE_KEY = 'theme';

function readStoredPreference(): ThemePreference {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

/** Выбор темы пользователя; 'system' — следовать настройке ОС. */
export const useThemeStore = create<{ preference: ThemePreference }>(() => ({
  preference: readStoredPreference(),
}));
