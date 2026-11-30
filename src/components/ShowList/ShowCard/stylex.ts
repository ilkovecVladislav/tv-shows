import * as stylex from '@stylexjs/stylex';
import { colors, motion, shadows } from '../../../tokens.stylex';

export const styles = stylex.create({
  card: {
    position: 'relative',
    display: 'flex',
    flexGrow: 1,
    flexDirection: 'column',
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: 20,
    boxShadow: {
      default: shadows.card,
      ':hover': shadows.cardHover,
    },
    transform: {
      default: 'translateY(0)',
      ':hover': 'translateY(-4px)',
    },
    transitionTimingFunction: 'ease',
    transitionDuration: {
      default: '160ms',
      '@media (prefers-reduced-motion: reduce)': '0ms',
    },
    transitionProperty: 'transform, box-shadow',
  },
  poster: {
    display: 'block',
    width: '100%',
    height: 'auto',
    aspectRatio: '2 / 3',
    objectFit: 'cover',
    backgroundColor: colors.surfaceHover,
  },
  posterFallback: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    aspectRatio: '2 / 3',
    fontSize: 40,
    fontWeight: 700,
    color: colors.posterText,
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    alignItems: 'flex-start',
    padding: 16,
  },
  name: {
    margin: 0,
    fontSize: 17,
    fontWeight: 650,
    lineHeight: 1.3,
    color: colors.text,
  },
  meta: {
    display: 'flex',
    gap: 12,
    margin: 0,
    fontSize: 13,
    color: colors.textMuted,
  },
  rating: {
    color: colors.accent,
  },
  genres: {
    margin: 0,
    fontSize: 12,
    color: colors.accentSoft,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
  },
  summary: {
    margin: 0,
    fontSize: 13,
    lineHeight: 1.55,
    color: colors.textMuted,
  },
  favorite: {
    position: 'absolute',
    top: 8,
    right: 8,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: {
      default: 34,
      '@media (pointer: coarse)': 44,
    },
    height: {
      default: 34,
      '@media (pointer: coarse)': 44,
    },
    color: colors.textMuted,
    cursor: {
      default: 'pointer',
      ':disabled': 'not-allowed',
    },
    backgroundColor: {
      default: colors.surface,
      ':disabled': colors.surface,
      ':hover': colors.surfaceHover,
    },
    borderWidth: 0,
    borderRadius: '50%',
    boxShadow: shadows.card,
    opacity: {
      default: 1,
      ':disabled': 0.55,
    },
    transitionTimingFunction: motion.easeOut,
    transitionDuration: motion.duration,
    transitionProperty: 'color, background-color, opacity',
  },
  favoriteActive: {
    color: colors.accent,
  },
  favoriteError: {
    margin: 0,
    fontSize: 12,
    color: colors.danger,
  },
});

const gradients = stylex.create({
  a: { backgroundImage: `linear-gradient(135deg, ${colors.thistle}, ${colors.skyBlue})` },
  b: { backgroundImage: `linear-gradient(135deg, ${colors.pastelPetal}, ${colors.thistle})` },
  c: { backgroundImage: `linear-gradient(135deg, ${colors.icyBlue}, ${colors.babyPink})` },
  d: { backgroundImage: `linear-gradient(135deg, ${colors.babyPink}, ${colors.pastelPetal})` },
  e: { backgroundImage: `linear-gradient(135deg, ${colors.skyBlue}, ${colors.icyBlue})` },
});

/** Пастельные градиенты для постеров-заглушек. */
export const posterGradients = [gradients.a, gradients.b, gradients.c, gradients.d, gradients.e];
