import type { ColorScheme } from '../../../hooks/useSystemColorScheme';

export type ThemeToggleViewModel = {
  /** схема, которая показана сейчас: выбранная вручную или системная */
  scheme: ColorScheme;
  /** доступное имя кнопки — действие, которое она сделает */
  label: string;
  handleToggle: () => void;
};
