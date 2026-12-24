import { useEffect, useState } from 'react';

const MOBILE_MAX_WIDTH_QUERY = '(max-width: 767px)';

export type BudgetCardPaginationKind = 'ledger' | 'credit';

export interface BudgetCardPaginationSizes {
  readonly ledger: number;
  readonly credit: number;
}

function resolvePaginationSizes(matchesMobile: boolean): BudgetCardPaginationSizes {
  if (matchesMobile) {
    return { ledger: 9, credit: 6 };
  }
  return { ledger: 12, credit: 8 };
}

export function useBudgetCardPaginationSizes(): BudgetCardPaginationSizes {
  const [sizes, setSizes] = useState(() =>
    resolvePaginationSizes(window.matchMedia(MOBILE_MAX_WIDTH_QUERY).matches),
  );

  useEffect(() => {
    const media = window.matchMedia(MOBILE_MAX_WIDTH_QUERY);
    const handleChange = () => {
      setSizes(resolvePaginationSizes(media.matches));
    };

    handleChange();
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  return sizes;
}

export function useBudgetCardItemsPerPage(kind: BudgetCardPaginationKind = 'credit'): number {
  const sizes = useBudgetCardPaginationSizes();
  return sizes[kind];
}
