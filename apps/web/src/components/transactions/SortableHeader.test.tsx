import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SortableHeader } from './SortableHeader';
import type { SortField } from './TransactionGrid.types';

const baseProps = {
  sortConfig: { field: 'date' as SortField, direction: 'desc' as const },
  filters: [],
  activeFilter: null,
  onSort: vi.fn(),
  onFilterClick: vi.fn(),
  onFilter: vi.fn(),
  onCloseFilter: vi.fn(),
  getFieldValues: () => ['Value A', 'Value B'],
  transactions: [],
};

describe('SortableHeader', () => {
  it('opens ColumnFilterMenu when filter is active for the field', () => {
    render(
      <table>
        <thead>
          <tr>
            <SortableHeader field="description" {...baseProps} activeFilter="description">
              Descrição
            </SortableHeader>
          </tr>
        </thead>
      </table>,
    );

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Buscar...')).toBeInTheDocument();
  });

  it('calls onCloseFilter when Escape is pressed', () => {
    const onCloseFilter = vi.fn();

    render(
      <table>
        <thead>
          <tr>
            <SortableHeader
              field="description"
              {...baseProps}
              activeFilter="description"
              onCloseFilter={onCloseFilter}
            >
              Descrição
            </SortableHeader>
          </tr>
        </thead>
      </table>,
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onCloseFilter).toHaveBeenCalledTimes(1);
  });
});
