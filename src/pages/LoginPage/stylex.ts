import * as stylex from '@stylexjs/stylex';
import { breakpoints, colors, motion, shadows } from '../../tokens.stylex';

export const styles = stylex.create({
  page: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: {
      default: '48px 16px',
      [breakpoints.tablet]: '72px 32px',
    },
  },
  title: {
    margin: 0,
    fontSize: {
      default: 28,
      [breakpoints.tablet]: 32,
    },
    fontWeight: 700,
    lineHeight: 1.15,
    color: colors.text,
    letterSpacing: '-0.02em',
  },
  subtitle: {
    margin: '8px 0 28px',
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    width: '100%',
    maxWidth: 400,
    padding: 24,
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: 20,
    boxShadow: shadows.card,
  },
  label: {
    fontSize: 13,
    fontWeight: 600,
    color: colors.text,
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    fontSize: 16,
    color: colors.text,
    backgroundColor: colors.surface,
    borderColor: {
      default: colors.surfaceBorder,
      ':user-invalid': colors.danger,
      ':focus': colors.skyBlue,
    },
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: 12,
    transitionTimingFunction: motion.easeOut,
    transitionDuration: motion.duration,
    transitionProperty: 'border-color',
  },
  submit: {
    padding: '12px 28px',
    marginTop: 8,
    fontSize: 14,
    fontWeight: 600,
    color: colors.onAccent,
    cursor: {
      default: 'pointer',
      ':disabled': 'default',
    },
    backgroundColor: {
      default: colors.thistle,
      ':hover': colors.accentHover,
    },
    borderWidth: 0,
    borderRadius: 999,
    opacity: {
      default: 1,
      ':disabled': 0.6,
    },
    transitionTimingFunction: motion.easeOut,
    transitionDuration: motion.duration,
    transitionProperty: 'background-color, opacity',
  },
  error: {
    marginTop: 16,
    fontSize: 14,
    color: colors.danger,
    textAlign: 'center',
  },
});
