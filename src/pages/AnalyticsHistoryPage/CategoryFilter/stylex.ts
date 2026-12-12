import * as stylex from '@stylexjs/stylex';
import { colors, motion } from '../../../tokens.stylex';

export const styles = stylex.create({
  row: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
    margin: '0 0 24px',
  },
  chip: {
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
    color: colors.onAccent,
    backgroundColor: colors.thistle,
    borderColor: 'transparent',
  },
});
