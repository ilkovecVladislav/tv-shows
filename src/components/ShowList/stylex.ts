import * as stylex from '@stylexjs/stylex';
import { breakpoints } from '../../tokens.stylex';

const fadeIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(8px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});

export const styles = stylex.create({
  grid: {
    display: 'grid',
    gridTemplateColumns: {
      default: 'repeat(auto-fill, minmax(150px, 1fr))',
      [breakpoints.tablet]: 'repeat(3, 1fr)',
    },
    gap: {
      default: 12,
      [breakpoints.tablet]: 24,
    },
    padding: 0,
    margin: 0,
    listStyle: 'none',
    // появление списка включается только без reduced motion, поэтому по умолчанию — none
    animationName: { default: 'none', '@media (prefers-reduced-motion: no-preference)': fadeIn },
    animationDuration: '240ms',
    animationTimingFunction: 'ease-out',
  },
  item: {
    display: 'flex',
    flexDirection: 'column',
  },
});
