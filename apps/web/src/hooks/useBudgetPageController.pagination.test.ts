import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useBudgetPageController } from './useBudgetPageController';

vi.mock('@/hooks/useBudget', () => ({
  useBudget: () => ({
    data: { receivables: [], payables: [], creditCards: [], cashFlow: null },
    isLoading: false,
    refetch: vi.fn(),
  }),
}));

vi.mock('@/hooks/useAccounts', () => ({
  useAccounts: () => ({ accounts: [] }),
}));

vi.mock('@/stores/company', () => ({
  useCompanyStore: () => ({ activeCompany: { id: 'company-1' } }),
}));

vi.mock('@tanstack/react-query', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@tanstack/react-query')>();
  return {
    ...actual,
    useQueries: () => [],
  };
});

vi.mock('./useBudgetCardItemsPerPage', () => ({
  useBudgetCardPaginationSizes: () => ({ ledger: 12, credit: 8 }),
}));

describe('useBudgetPageController pagination', () => {
  it('resets card pages when the month filter changes', async () => {
    const { result } = renderHook(() => useBudgetPageController());

    result.current.setReceivablesPage(3);
    result.current.setPayablesPage(2);
    result.current.setCardPage(4);

    result.current.setFilter({ month: '02', year: '2027' });

    await waitFor(() => {
      expect(result.current.receivablesPage).toBe(1);
      expect(result.current.payablesPage).toBe(1);
      expect(result.current.cardPage).toBe(1);
    });
  });
});
