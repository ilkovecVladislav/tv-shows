import * as stylex from '@stylexjs/stylex';
import { colors, motion } from '../../../tokens.stylex';

export const styles = stylex.create({
  nav: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    margin: '36px 0 0',
  },
  button: {
    minWidth: {
      default: 38,
      '@media (pointer: coarse)': 44,
    },
    minHeight: {
      default: 38,
      '@media (pointer: coarse)': 44,
    },
    padding: '0 10px',
    fontSize: 14,
    color: colors.text,
    cursor: {
      default: 'pointer',
      ':disabled': 'default',
    },
    backgroundColor: {
      default: 'transparent',
      ':disabled': 'transparent',
      ':hover': colors.surfaceHover,
    },
    borderRadius: 10,
    opacity: {
      default: 1,
      ':disabled': 0.35,
    },
    transitionTimingFunction: motion.easeOut,
    transitionDuration: motion.duration,
    transitionProperty: 'background-color, color, opacity',
  },
  wideButton: {
    padding: '0 14px',
  },
  currentPage: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: {
      default: 38,
      '@media (pointer: coarse)': 44,
    },
    minHeight: {
      default: 38,
      '@media (pointer: coarse)': 44,
    },
    padding: '0 10px',
    fontSize: 14,
    fontWeight: 600,
    color: colors.onAccent,
    backgroundColor: colors.thistle,
    borderRadius: 10,
  },
  gap: {
    padding: '0 6px',
    color: colors.textMuted,
  },
});
