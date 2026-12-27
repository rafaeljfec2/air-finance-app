import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ColumnFilterHeaderCell } from './ColumnFilterHeaderCell';

describe('ColumnFilterHeaderCell', () => {
  it('passes the filter button element as the click anchor', () => {
    const onFilterClick = vi.fn();

    render(
      <table>
        <thead>
          <tr>
            <ColumnFilterHeaderCell
              columnKey="category"
              columnLabel="Categoria"
              align="center"
              filters={[]}
              activeFilterColumn={null}
              onFilterClick={onFilterClick}
            >
              Categoria
            </ColumnFilterHeaderCell>
            <ColumnFilterHeaderCell
              columnKey="value"
              columnLabel="Valor"
              align="right"
              filters={[]}
              activeFilterColumn={null}
              onFilterClick={onFilterClick}
            >
              Valor
            </ColumnFilterHeaderCell>
          </tr>
        </thead>
      </table>,
    );

    const categoryFilter = screen.getByRole('button', { name: 'Filtrar coluna Categoria' });
    fireEvent.click(categoryFilter);

    expect(onFilterClick).toHaveBeenCalledTimes(1);
    const [, anchor] = onFilterClick.mock.calls[0] as [string, HTMLElement];
    expect(anchor).toBe(categoryFilter);
    expect(anchor.tagName).toBe('BUTTON');
  });
});
