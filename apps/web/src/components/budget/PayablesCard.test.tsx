import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { Payable } from '@/types/budget';

import { PayablesCard } from './PayablesCard';

vi.mock('framer-motion', () => ({
  AnimatePresence: ({ children }: { readonly children: ReactNode }) => children,
  motion: {
    div: ({
      children,
      className,
    }: {
      readonly children: ReactNode;
      readonly className?: string;
    }) => <div className={className}>{children}</div>,
  },
}));

const baseProps = {
  isLoading: false,
  currentPage: 1,
  itemsPerPage: 2,
  onPageChange: vi.fn(),
  onExpand: vi.fn(),
};

const payables: Payable[] = [
  {
    id: 'late',
    description: 'FATURA CARTAO',
    value: 500,
    dueDate: '2027-01-28',
    status: 'PENDING',
    type: 'credit_card',
  },
  {
    id: 'early',
    description: 'ALUGUEL',
    value: 1500,
    dueDate: '2027-01-05',
    status: 'PENDING',
    type: 'recurring',
  },
  {
    id: 'mid',
    description: 'TCross 1.4',
    value: 800,
    dueDate: '2027-01-15',
    status: 'PAID',
    type: 'recurring',
  },
];

describe('PayablesCard', () => {
  it('renders credit card payables before recurring items, each group by due date', () => {
    render(<PayablesCard {...baseProps} payables={payables} />);

    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1);
    const descriptions = rows
      .map((row) => within(row).getAllByRole('cell')[0]?.textContent?.trim())
      .filter((text) => text && text.length > 0);

    expect(descriptions).toEqual(['FATURA CARTAO', 'ALUGUEL']);
  });
});
