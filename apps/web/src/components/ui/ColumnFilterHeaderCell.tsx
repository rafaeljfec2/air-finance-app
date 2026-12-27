import { Filter } from 'lucide-react';
import type { ReactNode } from 'react';
import { useRef } from 'react';

import { cn } from '@/lib/utils';

export interface ColumnFilterState {
  readonly columnKey: string;
  readonly values: ReadonlySet<string>;
}

interface ColumnFilterHeaderCellProps {
  readonly columnKey: string;
  readonly columnLabel: string;
  readonly children?: ReactNode;
  readonly className?: string;
  readonly align?: 'left' | 'center' | 'right';
  readonly filters: readonly ColumnFilterState[];
  readonly activeFilterColumn: string | null;
  readonly onFilterClick: (columnKey: string, filterAnchor: HTMLElement) => void;
}

export function ColumnFilterHeaderCell({
  columnKey,
  columnLabel,
  children,
  className,
  align = 'left',
  filters,
  activeFilterColumn,
  onFilterClick,
}: Readonly<ColumnFilterHeaderCellProps>) {
  const filterButtonRef = useRef<HTMLButtonElement>(null);

  const labelAlignClass =
    align === 'center' ? 'text-center' : align === 'right' ? 'text-right' : 'text-left';

  const isOpen = activeFilterColumn === columnKey;

  return (
    <th
      data-column-filter-key={columnKey}
      className={cn('px-2 py-1.5 text-gray-400 relative overflow-hidden', className)}
    >
      <div className="flex items-center gap-1 min-w-0">
        <span className={cn('min-w-0 flex-1 truncate', labelAlignClass)}>
          {children ?? columnLabel}
        </span>
        <button
          ref={filterButtonRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (filterButtonRef.current) {
              onFilterClick(columnKey, filterButtonRef.current);
            }
          }}
          className={cn(
            'p-1 hover:bg-background dark:hover:bg-background-dark rounded-md transition-colors shrink-0',
            isOpen && 'bg-background/80 dark:bg-background-dark/80',
          )}
          aria-expanded={isOpen}
          aria-label={`Filtrar coluna ${columnLabel}`}
        >
          <Filter
            className={cn(
              'h-3 w-3',
              filters.some((filter) => filter.columnKey === columnKey && filter.values.size > 0)
                ? 'text-primary-500'
                : 'text-muted-foreground dark:text-muted-foreground-dark',
            )}
          />
        </button>
      </div>
    </th>
  );
}
