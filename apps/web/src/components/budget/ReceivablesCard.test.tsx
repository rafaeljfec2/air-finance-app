import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

import type { Receivable } from '@/types/budget';

import { ReceivablesCard } from './ReceivablesCard';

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

const receivables: Receivable[] = [
  {
    id: 'late',
    description: 'OUTSERA',
    value: 100,
    dueDate: '2027-01-25',
    status: 'PENDING',
  },
  {
    id: 'early',
    description: 'PAYIP',
    value: 200,
    dueDate: '2027-01-03',
    status: 'PENDING',
  },
  {
    id: 'mid',
    description: 'AIRBNB',
    value: 300,
    dueDate: '2027-01-10',
    status: 'RECEIVED',
  },
];

describe('ReceivablesCard', () => {
  it('renders the first page sorted by due date ascending', () => {
    render(<ReceivablesCard {...baseProps} receivables={receivables} />);

    const rows = within(screen.getByRole('table')).getAllByRole('row').slice(1);
    const descriptions = rows
      .map((row) => within(row).getAllByRole('cell')[0]?.textContent?.trim())
      .filter((text) => text && text.length > 0);

    expect(descriptions).toEqual(['PAYIP', 'AIRBNB']);
  });

  it('renders the second page from the date-sorted list', () => {
    render(
      <ReceivablesCard {...baseProps} receivables={receivables} currentPage={2} itemsPerPage={2} />,
    );

    expect(screen.getByText('OUTSERA')).toBeInTheDocument();
    expect(screen.queryByText('PAYIP')).not.toBeInTheDocument();
  });
});
