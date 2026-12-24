import { useEffect } from 'react';

export function useSyncPaginationPage(
  currentPage: number,
  safePage: number,
  onPageChange: (page: number) => void,
): void {
  useEffect(() => {
    if (currentPage !== safePage) {
      onPageChange(safePage);
    }
  }, [currentPage, onPageChange, safePage]);
}
