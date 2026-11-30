export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onChange: (page: number) => void;
}

export type PageItem = number | 'gap';

export type PaginationViewModel = {
  currentPage: number;
  items: readonly PageItem[];
  canPrev: boolean;
  canNext: boolean;
  goPrev: () => void;
  goNext: () => void;
  goTo: (page: number) => void;
};
