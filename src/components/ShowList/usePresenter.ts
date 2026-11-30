import type { ShowListProps, ShowListViewModel } from './types';

export function usePresenter({ shows }: ShowListProps): ShowListViewModel {
  return { shows };
}
