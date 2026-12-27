import { act, render, screen, waitFor } from '@testing-library/react';
import { useRef } from 'react';
import { describe, expect, it } from 'vitest';

import type { CreditCardBillTransaction } from '@/components/budget/sections/creditCardsSection.utils';

import { useCreditCardColumnFilters } from './useCreditCardColumnFilters';

const transactions: CreditCardBillTransaction[] = [
  {
    id: '1',
    description: 'Item A',
    value: 10,
    date: '2026-08-01',
    category: 'Cat',
  },
];

function Harness({ resetKey }: { readonly resetKey: string }) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const { columnFilterUi, columnFilterPortal, columnFilters } = useCreditCardColumnFilters({
    filterMenuSource: transactions,
    resetKey,
    scrollContainerRef,
  });

  return (
    <div
      data-testid="harness"
      data-active={columnFilterUi.activeFilterColumn ?? ''}
      data-filter-count={columnFilters.length}
    >
      <div ref={scrollContainerRef} className="h-48 overflow-y-auto" data-testid="scroll-root">
        <div className="h-[400px]">
          <button
            type="button"
            data-testid="description-filter"
            onClick={(event) => {
              columnFilterUi.onFilterClick('description', event.currentTarget);
            }}
          >
            Open filter
          </button>
        </div>
      </div>
      {columnFilterPortal}
    </div>
  );
}

describe('useCreditCardColumnFilters', () => {
  it('renders a fixed menu that tracks the anchor while the scroll container moves', async () => {
    render(<Harness resetKey="card-1" />);

    const openButton = screen.getByTestId('description-filter');
    openButton.getBoundingClientRect = () =>
      ({
        bottom: 200,
        left: 30,
        top: 180,
        right: 130,
        width: 100,
        height: 20,
        x: 30,
        y: 180,
        toJSON: () => ({}),
      }) as DOMRect;

    act(() => {
      openButton.click();
    });

    const menu = screen.getByRole('menu');
    expect(menu).toHaveStyle({ position: 'fixed', top: '204px', left: '30px' });

    openButton.getBoundingClientRect = () =>
      ({
        bottom: 120,
        left: 40,
        top: 100,
        right: 140,
        width: 100,
        height: 20,
        x: 40,
        y: 100,
        toJSON: () => ({}),
      }) as DOMRect;

    await act(async () => {
      screen.getByTestId('scroll-root').scrollTop = 80;
      screen.getByTestId('scroll-root').dispatchEvent(new Event('scroll', { bubbles: false }));
      await new Promise((resolve) => requestAnimationFrame(resolve));
    });

    await waitFor(() => {
      expect(menu).toHaveStyle({ top: '124px', left: '40px' });
    });
  });

  it('clears filters when resetKey changes', () => {
    const { rerender } = render(<Harness resetKey="card-1" />);

    act(() => {
      screen.getByRole('button', { name: 'Open filter' }).click();
    });

    expect(screen.getByRole('menu')).toBeInTheDocument();

    rerender(<Harness resetKey="card-2" />);

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByTestId('harness').getAttribute('data-filter-count')).toBe('0');
  });
});
