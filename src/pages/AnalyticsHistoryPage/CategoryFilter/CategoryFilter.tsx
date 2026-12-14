import * as stylex from '@stylexjs/stylex';
import { styles } from './stylex';
import type { CategoryFilterProps } from './types';

function CategoryFilter<T extends string>({ items, active, onSelect }: CategoryFilterProps<T>) {
  return (
    <div role="group" aria-label="Категории действий" {...stylex.props(styles.row)}>
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          aria-pressed={item.value === active}
          onClick={() => onSelect(item.value)}
          {...stylex.props(styles.chip, item.value === active && styles.chipActive)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export default CategoryFilter;
