import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import {
  useBudgetCardItemsPerPage,
  useBudgetCardPaginationSizes,
} from './useBudgetCardItemsPerPage';

function stubMatchMedia(matchesMobile: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: matchesMobile,
      media: '(max-width: 767px)',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
}

describe('useBudgetCardItemsPerPage', () => {
  it('returns 8 for desktop viewport (credit card default)', () => {
    stubMatchMedia(false);

    const { result } = renderHook(() => useBudgetCardItemsPerPage());

    expect(result.current).toBe(8);
    vi.unstubAllGlobals();
  });

  it('returns 6 for mobile viewport (credit card default)', () => {
    stubMatchMedia(true);

    const { result } = renderHook(() => useBudgetCardItemsPerPage());

    expect(result.current).toBe(6);
    vi.unstubAllGlobals();
  });

  it('returns 12 ledger rows on desktop via kind', () => {
    stubMatchMedia(false);

    const { result } = renderHook(() => useBudgetCardItemsPerPage('ledger'));

    expect(result.current).toBe(12);
    vi.unstubAllGlobals();
  });

  it('returns 9 ledger rows on mobile via kind', () => {
    stubMatchMedia(true);

    const { result } = renderHook(() => useBudgetCardItemsPerPage('ledger'));

    expect(result.current).toBe(9);
    vi.unstubAllGlobals();
  });
});

describe('useBudgetCardPaginationSizes', () => {
  it('returns ledger and credit sizes for desktop', () => {
    stubMatchMedia(false);

    const { result } = renderHook(() => useBudgetCardPaginationSizes());

    expect(result.current).toEqual({ ledger: 12, credit: 8 });
    vi.unstubAllGlobals();
  });

  it('returns ledger and credit sizes for mobile', () => {
    stubMatchMedia(true);

    const { result } = renderHook(() => useBudgetCardPaginationSizes());

    expect(result.current).toEqual({ ledger: 9, credit: 6 });
    vi.unstubAllGlobals();
  });
});
