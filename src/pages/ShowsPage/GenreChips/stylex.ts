import * as stylex from '@stylexjs/stylex';
import { colors, motion } from '../../../tokens.stylex';

export const styles = stylex.create({
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    margin: '0 0 16px',
  },
  chip: {
    display: 'inline-flex',
    gap: 8,
    alignItems: 'center',
    padding: '8px 16px',
    fontSize: 13,
    fontWeight: 500,
    color: colors.text,
    cursor: 'pointer',
    backgroundColor: {
      default: colors.surface,
      ':hover': colors.surfaceHover,
    },
    borderColor: {
      default: colors.surfaceBorder,
      ':hover': colors.skyBlue,
    },
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: 999,
    transitionTimingFunction: motion.easeOut,
    transitionDuration: motion.duration,
    transitionProperty: 'background-color, border-color, color',
  },
  chipActive: {
    fontWeight: 600,
    borderColor: 'transparent',
  },
  chipActiveNeutral: {
    backgroundColor: colors.surfaceActive,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
  },
});

// текст на пастельной заливке всегда тёмный: заливка не меняется в тёмной теме
const palette = stylex.create({
  thistle: { color: colors.onAccent, backgroundColor: colors.thistle },
  pastelPetal: { color: colors.onAccent, backgroundColor: colors.pastelPetal },
  babyPink: { color: colors.onAccent, backgroundColor: colors.babyPink },
  icyBlue: { color: colors.onAccent, backgroundColor: colors.icyBlue },
  skyBlue: { color: colors.onAccent, backgroundColor: colors.skyBlue },
});

/** Заливка активного чипа и цветная точка — порядок повторяет палитру проекта. */
export const chipPalette = [
  palette.thistle,
  palette.pastelPetal,
  palette.babyPink,
  palette.icyBlue,
  palette.skyBlue,
];
