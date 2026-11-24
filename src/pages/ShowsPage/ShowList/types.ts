import type { Show } from '../../../types/show';

export interface ShowListProps {
  shows: readonly Show[];
}

export type ShowListViewModel = {
  shows: readonly Show[];
};
