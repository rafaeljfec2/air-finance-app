import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';

import { CREDIT_CARD_TABLE_COLUMNS } from '@/components/budget/sections/creditCardsSection.constants';
import { isCreditCardColumnKey } from '@/components/budget/sections/creditCardsSection.utils';
import type { CreditCardBillTransaction } from '@/components/budget/sections/creditCardsSection.utils';
import type { ColumnFilterState } from '@/components/ui/ColumnFilterHeaderCell';
import { ColumnFilterMenu } from '@/components/ui/ColumnFilterMenu';
import {
  computeColumnFilterMenuPositionFromElement,
  type ColumnFilterMenuAlign,
} from '@/components/ui/columnFilterPosition';
import { subscribeColumnFilterPositionUpdates } from '@/components/ui/columnFilterScroll';
import {
  getCreditCardColumnFilterValues,
  type CreditCardColumnFilter,
  type CreditCardColumnFilterKey,
} from '@/utils/creditCardTransactionFilters';

interface OpenColumnFilterState {
  readonly key: CreditCardColumnFilterKey;
  readonly columnAlign: ColumnFilterMenuAlign;
  readonly position: { readonly top: number; readonly left: number };
}

function getCreditCardColumnAlign(key: CreditCardColumnFilterKey): ColumnFilterMenuAlign {
  return CREDIT_CARD_TABLE_COLUMNS.find((column) => column.key === key)?.align ?? 'left';
}

function positionForFilterAnchor(
  anchor: HTMLElement,
  columnAlign: ColumnFilterMenuAlign,
): { readonly position: { readonly top: number; readonly left: number } } {
  return {
    position: computeColumnFilterMenuPositionFromElement(anchor, columnAlign),
  };
}

interface UseCreditCardColumnFiltersOptions {
  readonly filterMenuSource: readonly CreditCardBillTransaction[];
  readonly resetKey: string;
  readonly scrollContainerRef: RefObject<HTMLElement | null>;
}

export function useCreditCardColumnFilters({
  filterMenuSource,
  resetKey,
  scrollContainerRef,
}: UseCreditCardColumnFiltersOptions) {
  const [columnFilters, setColumnFilters] = useState<CreditCardColumnFilter[]>([]);
  const [openColumnFilter, setOpenColumnFilter] = useState<OpenColumnFilterState | null>(null);
  const filterAnchorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setColumnFilters([]);
    setOpenColumnFilter(null);
    filterAnchorRef.current = null;
  }, [resetKey]);

  const openFilterColumnKey = openColumnFilter?.key ?? null;

  useEffect(() => {
    const anchor = filterAnchorRef.current;
    if (!openFilterColumnKey || !anchor) {
      return;
    }

    const scrollRoot = scrollContainerRef.current;
    const extraScrollRoots = scrollRoot ? [scrollRoot] : [];

    return subscribeColumnFilterPositionUpdates(
      anchor,
      () => {
        const activeAnchor = filterAnchorRef.current;
        if (!activeAnchor) {
          return;
        }
        setOpenColumnFilter((current) =>
          current
            ? {
                ...current,
                ...positionForFilterAnchor(activeAnchor, current.columnAlign),
              }
            : null,
        );
      },
      extraScrollRoots,
    );
  }, [openFilterColumnKey, scrollContainerRef]);

  const handleColumnFilterClick = useCallback((columnKey: string, filterAnchor: HTMLElement) => {
    if (!isCreditCardColumnKey(columnKey)) {
      return;
    }
    const columnAlign = getCreditCardColumnAlign(columnKey);

    setOpenColumnFilter((current) => {
      if (current?.key === columnKey && filterAnchorRef.current === filterAnchor) {
        filterAnchorRef.current = null;
        return null;
      }
      filterAnchorRef.current = filterAnchor;
      return {
        key: columnKey,
        columnAlign,
        ...positionForFilterAnchor(filterAnchor, columnAlign),
      };
    });
  }, []);

  const handleColumnFilter = useCallback((columnKey: string, values: Set<string>) => {
    if (!isCreditCardColumnKey(columnKey)) {
      return;
    }
    setColumnFilters((prev) => {
      const next = prev.filter((filter) => filter.field !== columnKey);
      if (values.size > 0) {
        next.push({ field: columnKey, values });
      }
      return next;
    });
  }, []);

  const handleCloseColumnFilter = useCallback(() => {
    filterAnchorRef.current = null;
    setOpenColumnFilter(null);
  }, []);

  const columnFilterUi = useMemo(
    (): {
      readonly filters: readonly ColumnFilterState[];
      readonly activeFilterColumn: string | null;
      readonly onFilterClick: (columnKey: string, filterAnchor: HTMLElement) => void;
    } => ({
      filters: columnFilters.map((filter) => ({
        columnKey: filter.field,
        values: filter.values,
      })),
      activeFilterColumn: openColumnFilter?.key ?? null,
      onFilterClick: handleColumnFilterClick,
    }),
    [columnFilters, handleColumnFilterClick, openColumnFilter?.key],
  );

  const columnFilterPortal = useMemo(() => {
    if (!openColumnFilter) {
      return null;
    }

    const columnLabel =
      CREDIT_CARD_TABLE_COLUMNS.find((column) => column.key === openColumnFilter.key)?.label ?? '';
    const items = getCreditCardColumnFilterValues(filterMenuSource, openColumnFilter.key);
    const selectedValues =
      columnFilters.find((filter) => filter.field === openColumnFilter.key)?.values ??
      new Set<string>();
    const valueSortMode =
      CREDIT_CARD_TABLE_COLUMNS.find((column) => column.key === openColumnFilter.key)
        ?.filterValueSortMode ?? 'text';

    return createPortal(
      <ColumnFilterMenu
        columnKey={openColumnFilter.key}
        columnLabel={columnLabel}
        items={items}
        selectedValues={selectedValues}
        onFilter={handleColumnFilter}
        onClose={handleCloseColumnFilter}
        position={openColumnFilter.position}
        positionStrategy="fixed"
        valueSortMode={valueSortMode}
      />,
      document.body,
    );
  }, [
    columnFilters,
    filterMenuSource,
    handleCloseColumnFilter,
    handleColumnFilter,
    openColumnFilter,
  ]);

  return {
    columnFilters,
    columnFilterUi,
    columnFilterPortal,
  };
}
