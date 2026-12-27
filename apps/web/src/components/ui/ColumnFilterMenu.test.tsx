import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ColumnFilterMenu } from './ColumnFilterMenu';

describe('ColumnFilterMenu', () => {
  const items = ['Amazon Br', 'Supermercado', 'Posto Jacinto'];

  it('filters options when searching', () => {
    const onFilter = vi.fn();
    const onClose = vi.fn();

    render(
      <ColumnFilterMenu
        columnKey="description"
        columnLabel="Descrição"
        items={items}
        selectedValues={new Set()}
        onFilter={onFilter}
        onClose={onClose}
        valueSortMode="text"
      />,
    );

    fireEvent.change(screen.getByPlaceholderText('Buscar...'), { target: { value: 'amazon' } });

    expect(screen.getByLabelText('Filtrar por Amazon Br')).toBeInTheDocument();
    expect(screen.queryByLabelText('Filtrar por Supermercado')).not.toBeInTheDocument();
  });

  it('selects all visible values when clicking Selecionar todos', () => {
    const onFilter = vi.fn();
    const onClose = vi.fn();

    render(
      <ColumnFilterMenu
        columnKey="description"
        columnLabel="Descrição"
        items={items}
        selectedValues={new Set()}
        onFilter={onFilter}
        onClose={onClose}
        valueSortMode="text"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Selecionar todos os valores' }));

    expect(onFilter).toHaveBeenCalledTimes(1);
    const [, selected] = onFilter.mock.calls[0] as [string, Set<string>];
    expect(selected).toEqual(new Set(items));
  });

  it('clears the filter when clicking Limpar', () => {
    const onFilter = vi.fn();
    const onClose = vi.fn();

    render(
      <ColumnFilterMenu
        columnKey="description"
        columnLabel="Descrição"
        items={items}
        selectedValues={new Set(['Amazon Br'])}
        onFilter={onFilter}
        onClose={onClose}
        valueSortMode="text"
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Limpar seleção' }));

    expect(onFilter).toHaveBeenCalledWith('description', new Set());
  });

  it('toggles a checkbox and notifies the parent', () => {
    const onFilter = vi.fn();
    const onClose = vi.fn();

    render(
      <ColumnFilterMenu
        columnKey="description"
        columnLabel="Descrição"
        items={items}
        selectedValues={new Set()}
        onFilter={onFilter}
        onClose={onClose}
        valueSortMode="text"
      />,
    );

    fireEvent.click(screen.getByLabelText('Filtrar por Amazon Br'));

    expect(onFilter).toHaveBeenCalledTimes(1);
    const [, selected] = onFilter.mock.calls[0] as [string, Set<string>];
    expect(selected).toEqual(new Set(['Amazon Br']));
  });

  it('calls onClose when Escape is pressed', () => {
    const onFilter = vi.fn();
    const onClose = vi.fn();

    render(
      <ColumnFilterMenu
        columnKey="description"
        columnLabel="Descrição"
        items={items}
        selectedValues={new Set()}
        onFilter={onFilter}
        onClose={onClose}
        valueSortMode="text"
      />,
    );

    fireEvent.keyDown(document, { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
