import * as stylex from '@stylexjs/stylex';
import { breakpoints, colors, motion } from '../../tokens.stylex';
import { darkTheme } from '../../themes';
import type { ColorScheme } from '../../hooks/useSystemColorScheme';

export const styles = stylex.create({
  root: {
    minHeight: '100dvh',
    color: colors.text,
    colorScheme: 'light dark',
    backgroundColor: colors.pageTop,
    backgroundImage: colors.pageGlow
  },
  // нативный интерфейс браузера (поля, полоса прокрутки) следует за ручным выбором темы
  schemeDark: {
    colorScheme: 'dark'
  },
  schemeLight: {
    colorScheme: 'light'
  },
  container: {
    maxWidth: 1280,
    margin: '0 auto'
  },
  bar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: {
      default: 8,
      [breakpoints.tablet]: 16
    },
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: {
      default: '10px 16px',
      [breakpoints.tablet]: '12px 32px'
    }
  },
  nav: {
    display: 'flex',
    gap: 4
  },
  link: {
    padding: {
      default: '8px 14px',
      '@media (pointer: coarse)': '13px 14px'
    },
    fontSize: 14,
    fontWeight: 600,
    color: colors.textMuted,
    textAlign: 'center',
    textDecoration: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.surfaceHover
    },
    borderRadius: 999,
    transitionTimingFunction: motion.easeOut,
    transitionDuration: motion.duration,
    transitionProperty: 'background-color, color'
  },
  linkActive: {
    color: colors.onAccent,
    backgroundColor: colors.thistle
  },
  // на узком экране переносится на свою строку и прижимается вправо
  actions: {
    display: 'flex',
    gap: 12,
    alignItems: 'center',
    minWidth: 0,
    marginInlineStart: 'auto'
  },
  user: {
    display: 'flex',
    gap: 12,
    alignItems: 'center',
    minWidth: 0
  },
  email: {
    minWidth: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    fontSize: 14,
    fontWeight: 600,
    color: colors.text,
    whiteSpace: 'nowrap'
  },
  button: {
    padding: {
      default: '8px 16px',
      '@media (pointer: coarse)': '12px 16px'
    },
    fontSize: 14,
    fontWeight: 600,
    color: colors.text,
    textAlign: 'center',
    textDecoration: 'none',
    cursor: {
      default: 'pointer',
      ':disabled': 'default'
    },
    backgroundColor: {
      default: colors.surface,
      ':disabled': colors.surface,
      ':hover': colors.surfaceHover
    },
    borderColor: colors.surfaceBorder,
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: 999,
    opacity: {
      default: 1,
      ':disabled': 0.6
    },
    transitionTimingFunction: motion.easeOut,
    transitionDuration: motion.duration,
    transitionProperty: 'background-color, color, border-color, opacity'
  },
  logoutError: {
    margin: {
      default: '0 16px 12px',
      [breakpoints.tablet]: '0 32px 12px'
    },
    fontSize: 13,
    color: colors.danger
  },
  loading: {
    margin: {
      default: '56px 16px',
      [breakpoints.tablet]: '56px 32px'
    },
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center'
  }
});

/** Классы темы для корня: тёмная перезаписывает токены, colorScheme настраивает нативный интерфейс браузера. */
export function themeStyles(theme: ColorScheme) {
  return theme === 'dark' ? [darkTheme, styles.schemeDark] : styles.schemeLight;
}
