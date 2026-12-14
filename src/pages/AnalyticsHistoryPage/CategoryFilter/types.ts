export interface CategoryFilterItem<T extends string> {
  value: T;
  label: string;
}

export interface CategoryFilterProps<T extends string> {
  items: readonly CategoryFilterItem<T>[];
  active: T;
  onSelect: (value: T) => void;
}
