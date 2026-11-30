import * as stylex from '@stylexjs/stylex';
import { colors, motion } from '../../../tokens.stylex';

export const styles = stylex.create({
  button: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: {
      default: 38,
      '@media (pointer: coarse)': 44,
    },
    height: {
      default: 38,
      '@media (pointer: coarse)': 44,
    },
    color: colors.text,
    cursor: 'pointer',
    backgroundColor: {
      default: 'transparent',
      ':hover': colors.surfaceHover,
    },
    borderWidth: 0,
    borderRadius: '50%',
    transitionTimingFunction: motion.easeOut,
    transitionDuration: motion.duration,
    transitionProperty: 'background-color, color',
  },
  icon: {
    flexShrink: 0,
    width: 18,
    height: 18,
  },
});
