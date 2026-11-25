import * as stylex from '@stylexjs/stylex';
import { colors } from '../../tokens.stylex';

export const styles = stylex.create({
  root: {
    minHeight: '100dvh',
    backgroundColor: colors.pageTop,
    backgroundImage:
      'radial-gradient(70rem 40rem at 110% -10%, rgba(255, 200, 221, 0.5), transparent 60%), radial-gradient(60rem 40rem at -20% 10%, rgba(189, 224, 254, 0.5), transparent 60%), radial-gradient(50rem 30rem at 50% 120%, rgba(205, 180, 219, 0.4), transparent 60%)'
  },
  container: {
    maxWidth: 1280,
    margin: '0 auto'
  },
  bar: {
    display: 'flex',
    gap: 16,
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 32px'
  },
  nav: {
    display: 'flex',
    gap: 4
  },
  link: {
    padding: '8px 14px',
    fontSize: 14,
    fontWeight: 600,
    color: colors.textMuted,
    textAlign: 'center',
    textDecoration: 'none',
    backgroundColor: {
      default: 'transparent',
      ':hover': '#f3eaf7'
    },
    borderRadius: 999
  },
  linkActive: {
    color: colors.text,
    backgroundColor: colors.thistle
  },
  user: {
    display: 'flex',
    gap: 12,
    alignItems: 'center'
  },
  email: {
    fontSize: 14,
    fontWeight: 600,
    color: colors.text
  },
  button: {
    padding: '8px 16px',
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
      ':hover': '#f5eef9'
    },
    borderColor: colors.surfaceBorder,
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: 999,
    opacity: {
      default: 1,
      ':disabled': 0.6
    }
  },
  logoutError: {
    margin: '0 32px 12px',
    fontSize: 13,
    color: '#b3261e'
  },
  loading: {
    margin: '56px 32px',
    fontSize: 15,
    color: colors.textMuted,
    textAlign: 'center'
  }
});
