import * as stylex from '@stylexjs/stylex';
import { colors } from '../../tokens.stylex';

export const styles = stylex.create({
  page: {
    maxWidth: 1044,
    padding: '40px 32px 72px',
    margin: '0 auto',
  },
  title: {
    margin: '0 0 24px',
    fontSize: 32,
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
    color: colors.text,
    cursor: 'pointer',
    backgroundColor: {
      default: colors.thistle,
      ':hover': '#c1a2d1',
    },
    borderWidth: 0,
    borderRadius: 999,
  },
});
