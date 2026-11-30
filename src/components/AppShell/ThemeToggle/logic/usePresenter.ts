import { useSystemColorScheme } from '../../../../hooks/useSystemColorScheme';
import { useThemeStore } from '../../../../store/theme';
import type { ThemeToggleViewModel } from '../types';
import { nextThemePreference } from '../utils';
import { setThemePreference } from './tasks/setThemePreference';

export function usePresenter(): ThemeToggleViewModel {
  const preference = useThemeStore((state) => state.preference);
  const systemScheme = useSystemColorScheme();
  const scheme = preference === 'system' ? systemScheme : preference;

  return {
    scheme,
    label: scheme === 'dark' ? 'Переключить на светлую тему' : 'Переключить на тёмную тему',
    handleToggle: () => setThemePreference(nextThemePreference(scheme, systemScheme)),
  };
}
