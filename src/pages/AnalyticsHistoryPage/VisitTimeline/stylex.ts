import * as stylex from '@stylexjs/stylex';
import { colors, shadows } from '../../../tokens.stylex';

export const styles = stylex.create({
  timeline: {
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
  },
  visit: {
    padding: '20px 24px',
    backgroundColor: colors.surface,
    borderColor: colors.surfaceBorder,
    borderStyle: 'solid',
    borderWidth: 1,
    borderRadius: 16,
    boxShadow: shadows.card,
  },
  visitTitle: {
    margin: 0,
    fontSize: 16,
    fontWeight: 700,
    color: colors.text,
  },
  visitMeta: {
    margin: '4px 0 16px',
    fontSize: 13,
    color: colors.textMuted,
  },
  eventList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    padding: 0,
    paddingInlineStart: 16,
    margin: 0,
    listStyle: 'none',
    borderInlineStartColor: colors.thistle,
    borderInlineStartStyle: 'solid',
    borderInlineStartWidth: 2,
  },
  eventRow: {
    display: 'flex',
    gap: 12,
    alignItems: 'baseline',
  },
  eventTime: {
    minWidth: 64,
    fontSize: 13,
    color: colors.textMuted,
  },
  eventDescription: {
    fontSize: 14,
    color: colors.text,
  },
});
