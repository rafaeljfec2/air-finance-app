import { ArrowUpDown, Filter } from 'lucide-react';
import type React from 'react';
import { useRef, useState, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';

import { ColumnFilterMenu } from '@/components/ui/ColumnFilterMenu';
import {
  computeColumnFilterMenuPositionFromElement,
  type ColumnFilterMenuAlign,
} from '@/components/ui/columnFilterPosition';
import { subscribeColumnFilterPositionUpdates } from '@/components/ui/columnFilterScroll';
import { cn } from '@/lib/utils';

import type {
  SortField,
  SortDirection,
  FilterValue,
  TransactionGridTransaction,
} from './TransactionGrid.types';

interface SortableHeaderProps {
  field: SortField;
  children: React.ReactNode;
  className?: string;
  sortConfig: { field: SortField; direction: SortDirection };
  filters: FilterValue[];
  activeFilter: SortField | null;
  onSort: (field: SortField) => void;
  onFilterClick: (field: SortField) => void;
  onFilter: (field: SortField, values: Set<string>) => void;
  onCloseFilter: () => void;
  getFieldValues: (transactions: TransactionGridTransaction[], field: SortField) => string[];
  transactions: TransactionGridTransaction[];
  spacious?: boolean;
}

export function SortableHeader({
  field,
  children,
  className,
  sortConfig,
  filters,
  activeFilter,
  onSort,
  onFilterClick,
  onFilter,
  onCloseFilter,
  getFieldValues,
  transactions,
  spacious = false,
}: Readonly<SortableHeaderProps>) {
  const filterButtonRef = useRef<HTMLButtonElement>(null);
  const [portalPosition, setPortalPosition] = useState<{
    readonly top: number;
    readonly left: number;
  } | null>(null);
  const isOpen = activeFilter === field;

  const columnAlign: ColumnFilterMenuAlign =
    field === 'credit' || field === 'debit' || field === 'balance' ? 'right' : 'left';

  const updatePortalPosition = useCallback(() => {
    if (!filterButtonRef.current) return;
    setPortalPosition(
      computeColumnFilterMenuPositionFromElement(filterButtonRef.current, columnAlign),
    );
  }, [columnAlign]);

  useEffect(() => {
    if (!isOpen) {
      setPortalPosition(null);
      return;
    }

    const anchor = filterButtonRef.current;
    if (!anchor) {
      return;
    }

    updatePortalPosition();
    return subscribeColumnFilterPositionUpdates(anchor, updatePortalPosition);
  }, [isOpen, updatePortalPosition]);

  const getAriaSort = () => {
    if (sortConfig.field !== field) return 'none';
    return sortConfig.direction === 'asc' ? 'ascending' : 'descending';
  };

  const headerStyle = spacious
    ? { paddingTop: '12px', paddingBottom: '12px', lineHeight: '1.5' }
    : { paddingTop: '4px', paddingBottom: '4px', lineHeight: '1.0' };
  const headerPaddingClass = spacious ? 'py-2 px-2' : 'py-1 px-2';

  return (
    <th
      className={cn(
        'text-left',
        headerPaddingClass,
        'text-xs font-medium text-muted-foreground dark:text-muted-foreground-dark cursor-pointer hover:bg-background/50 dark:hover:bg-background-dark/50 transition-colors group select-none relative align-middle',
        className,
      )}
      style={headerStyle}
      role="columnheader"
      aria-sort={getAriaSort()}
      onClick={() => onSort(field)}
    >
      <div className="flex items-center gap-1 min-w-0">
        <div
          className={cn(
            'flex min-w-0 flex-1 items-center gap-1',
            field === 'credit' || field === 'debit' || field === 'balance'
              ? 'justify-end'
              : 'justify-start',
          )}
        >
          <span className="min-w-0 truncate">{children}</span>
          <ArrowUpDown
            className={cn(
              'h-3 w-3 shrink-0 transition-all',
              sortConfig.field === field ? 'opacity-100' : 'opacity-0 group-hover:opacity-50',
              sortConfig.field === field && sortConfig.direction === 'asc' && 'rotate-180',
            )}
          />
        </div>
        <button
          ref={filterButtonRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onFilterClick(field);
          }}
          className="shrink-0 p-1 hover:bg-background dark:hover:bg-background-dark rounded-md transition-colors"
          aria-label={`Filtrar coluna ${typeof children === 'string' ? children : field}`}
        >
          <Filter
            className={cn(
              'h-3 w-3',
              filters.some((f) => f.field === field)
                ? 'text-primary-500'
                : 'text-muted-foreground dark:text-muted-foreground-dark',
            )}
          />
        </button>
      </div>
      {activeFilter === field &&
        portalPosition &&
        createPortal(
          <ColumnFilterMenu
            columnKey={field}
            columnLabel={typeof children === 'string' ? children : field}
            items={getFieldValues(transactions, field)}
            selectedValues={filters.find((f) => f.field === field)?.values ?? new Set()}
            onFilter={(columnKey, values) => onFilter(columnKey as SortField, values)}
            onClose={onCloseFilter}
            position={portalPosition}
            positionStrategy="fixed"
            valueSortMode={
              field === 'credit' || field === 'debit' || field === 'balance' ? 'numeric' : 'text'
            }
          />,
          document.body,
        )}
    </th>
  );
}
