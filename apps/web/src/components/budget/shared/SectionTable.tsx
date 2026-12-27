import type { ReactNode } from 'react';

import {
  ColumnFilterHeaderCell,
  type ColumnFilterState,
} from '@/components/ui/ColumnFilterHeaderCell';
import type { ColumnFilterValueSortMode } from '@/components/ui/ColumnFilterMenu';

export interface TableColumn {
  readonly key: string;
  readonly label: string;
  readonly width: string;
  readonly align?: 'left' | 'center' | 'right';
  readonly filterable?: boolean;
  readonly filterValueSortMode?: ColumnFilterValueSortMode;
}

interface SectionTableColumnFilterProps {
  readonly filters: readonly ColumnFilterState[];
  readonly activeFilterColumn: string | null;
  readonly onFilterClick: (columnKey: string, filterAnchor: HTMLElement) => void;
}

interface SectionTableProps<T> {
  readonly columns: TableColumn[];
  readonly data: T[];
  readonly keyExtractor: (item: T) => string;
  readonly renderCell: (item: T, column: TableColumn) => ReactNode;
  readonly columnFilter?: SectionTableColumnFilterProps;
}

export function SectionTable<T>({
  columns,
  data,
  keyExtractor,
  renderCell,
  columnFilter,
}: SectionTableProps<T>) {
  const getAlignClass = (align?: 'left' | 'center' | 'right') => {
    switch (align) {
      case 'center':
        return 'text-center';
      case 'right':
        return 'text-right';
      default:
        return 'text-left';
    }
  };

  return (
    <table className="w-full table-fixed text-xs">
      <thead
        className={
          columnFilter
            ? 'sticky top-0 z-10 bg-background dark:bg-background-dark shadow-[0_1px_0_0] shadow-border/60 dark:shadow-border-dark/60'
            : undefined
        }
      >
        <tr>
          {columns.map((col) => {
            if (col.filterable && columnFilter) {
              return (
                <ColumnFilterHeaderCell
                  key={col.key}
                  columnKey={col.key}
                  columnLabel={col.label}
                  className={col.width}
                  align={col.align}
                  filters={columnFilter.filters}
                  activeFilterColumn={columnFilter.activeFilterColumn}
                  onFilterClick={columnFilter.onFilterClick}
                >
                  {col.label}
                </ColumnFilterHeaderCell>
              );
            }

            return (
              <th
                key={col.key}
                className={`px-2 py-1.5 text-gray-400 ${col.width} ${getAlignClass(col.align)}`}
              >
                {col.label}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody className="divide-y divide-border/60 dark:divide-border-dark/60">
        {data.map((item) => (
          <tr key={keyExtractor(item)}>
            {columns.map((col) => (
              <td key={col.key} className={`px-2 py-1.5 ${getAlignClass(col.align)}`}>
                {renderCell(item, col)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
