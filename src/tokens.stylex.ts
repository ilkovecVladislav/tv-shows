import * as stylex from '@stylexjs/stylex';

export const breakpoints = stylex.defineConsts({
  tablet: '@media (min-width: 768px)',
});

/** Переходы цвета и прозрачности; для движения рядом добавляется отключение при reduced motion. */
export const motion = stylex.defineConsts({
  duration: '160ms',
  easeOut: 'ease-out',
});

/**
 * Семантические цвета. Здесь светлые значения, тёмные — в themes.ts (darkTheme).
 * От темы не зависят брендовые цвета и текст на пастельных заливках (`onAccent`,
 * `posterText`): заливки светлые в обеих темах.
 */
export const colors = stylex.defineVars({
  thistle: '#cdb4db',
  pastelPetal: '#ffc8dd',
  babyPink: '#ffafcc',
  icyBlue: '#bde0fe',
  skyBlue: '#a2d2ff',
  onAccent: '#3b2e40',
  posterText: '#5d4a66',
  accent: '#8a5fb0',
  accentSoft: '#a37fb8',
  accentHover: '#c1a2d1',
  danger: '#b3261e',
  text: '#3b2e40',
  textMuted: '#8e7f96',
  surface: '#ffffff',
  surfaceHover: '#f5eef9',
  surfaceActive: '#e7d5f0',
  surfaceBorder: '#e4d2ea',
  pageTop: '#fdfbff',
  pageGlow:
    'radial-gradient(70rem 40rem at 110% -10%, rgba(255, 200, 221, 0.5), transparent 60%), radial-gradient(60rem 40rem at -20% 10%, rgba(189, 224, 254, 0.5), transparent 60%), radial-gradient(50rem 30rem at 50% 120%, rgba(205, 180, 219, 0.4), transparent 60%)',
});

/** Здесь светлые значения, тёмные — в themes.ts (darkTheme). */
export const shadows = stylex.defineVars({
  card: '0 12px 32px rgba(205, 180, 219, 0.28)',
  cardHover: '0 20px 44px rgba(205, 180, 219, 0.45)',
  search: '0 10px 28px rgba(205, 180, 219, 0.35)',
  searchFocus: '0 10px 28px rgba(205, 180, 219, 0.35), 0 0 0 4px rgba(162, 210, 255, 0.4)',
});
