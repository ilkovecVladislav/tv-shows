import * as stylex from '@stylexjs/stylex';
import { colors, shadows } from './tokens.stylex';

/** Тёмная палитра. Светлая — это значения токенов по умолчанию из tokens.stylex.ts. */
const darkColors = stylex.createTheme(colors, {
  accent: '#c9a6e8',
  accentSoft: '#b79fd0',
  accentHover: '#b9a2cf',
  danger: '#ffb4ab',
  text: '#efe8f3',
  textMuted: '#a99cb1',
  surface: '#221a29',
  surfaceHover: '#2f2538',
  surfaceActive: '#3d2f49',
  surfaceBorder: '#3a2f42',
  pageTop: '#17121d',
  pageGlow:
    'radial-gradient(70rem 40rem at 110% -10%, rgba(255, 200, 221, 0.12), transparent 60%), radial-gradient(60rem 40rem at -20% 10%, rgba(189, 224, 254, 0.1), transparent 60%), radial-gradient(50rem 30rem at 50% 120%, rgba(205, 180, 219, 0.1), transparent 60%)',
});

const darkShadows = stylex.createTheme(shadows, {
  card: '0 12px 32px rgba(0, 0, 0, 0.45)',
  cardHover: '0 20px 44px rgba(0, 0, 0, 0.6)',
  search: '0 10px 28px rgba(0, 0, 0, 0.4)',
  searchFocus: '0 10px 28px rgba(0, 0, 0, 0.4), 0 0 0 4px rgba(162, 210, 255, 0.35)',
});

/** Классы тёмной темы. Применяются к корню приложения — см. themeStyles в AppShell/stylex.ts. */
export const darkTheme = [darkColors, darkShadows];
