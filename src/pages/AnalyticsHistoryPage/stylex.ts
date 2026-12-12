import * as stylex from '@stylexjs/stylex';
import { breakpoints, colors, motion } from '../../tokens.stylex';

export const styles = stylex.create({
  page: {
    maxWidth: 1044,
    padding: {
      default: '24px 16px 56px',
      [breakpoints.tablet]: '40px 32px 72px',
    },
    margin: '0 auto',
  },
  backLink: {
    display: 'inline-flex',
    marginBottom: 8,
    fontSize: 14,
    fontWeight: 600,
    color: {
      default: colors.textMuted,
      ':hover': colors.accent,
    },
    textDecoration: 'none',
  },
  title: {
    margin: '0 0 24px',
    fontSize: {
      default: 28,
      [breakpoints.tablet]: 32,
    },
    fontWeight: 700,
    lineHeight: 1.15,
    color: colors.text,
    letterSpacing: '-0.02em',
  },
  hint: {
    margin: '40px 0',
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
  },
  link: {
    fontWeight: 600,
    color: colors.text,
  },
  stateBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    alignItems: 'center',
    margin: '40px 0',
  },
  retryButton: {
    padding: '10px 28px',
    fontSize: 14,
    fontWeight: 600,
    color: colors.onAccent,
    cursor: 'pointer',
    backgroundColor: {
      default: colors.thistle,
      ':hover': colors.accentHover,
    },
    borderWidth: 0,
    borderRadius: 999,
    transitionTimingFunction: motion.easeOut,
    transitionDuration: motion.duration,
    transitionProperty: 'background-color',
  },
  note: {
    margin: '0 0 16px',
    fontSize: 13,
    color: colors.textMuted,
  },
});
