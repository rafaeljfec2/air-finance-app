import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { CardStat } from '@/components/budget';
import { CreditCardBrandIcon } from '@/components/budget/CreditCardBrandIcon';
import { useCreditCardColumnFilters } from '@/components/budget/hooks/useCreditCardColumnFilters';
import {
  EmptyState,
  GroupContainer,
  GroupHeader,
  SectionLoader,
  SectionTable,
} from '@/components/budget/shared';
import type { CreditCard, CreditCardBill } from '@/types/budget';
import {
  applyCreditCardColumnFilters,
  calculateCreditCardTotals,
  filterCreditCardTransactions,
  isDebitTransaction,
  sumCreditCardTransactions,
  type CreditCardGridFilter,
} from '@/utils/creditCardTransactionFilters';
import { formatDate } from '@/utils/date';

import { CREDIT_CARD_KPI_LABELS, CREDIT_CARD_TABLE_COLUMNS } from './creditCardsSection.constants';
import {
  getCreditCardButtonClass,
  getCreditCardKpiGroupColor,
  sortCreditCardTransactionsByDateDesc,
  splitCreditCardTransactions,
  type CreditCardBillTransaction,
} from './creditCardsSection.utils';
import { renderCreditCardTableCell } from './renderCreditCardTableCell';

interface CreditCardsSectionProps {
  readonly cards: CreditCard[];
  readonly activeBill: CreditCardBill | undefined;
  readonly activeCardLimit: number;
  readonly activeCardBillTotal: number;
  readonly activeCardTab: string;
  readonly isLoading: boolean;
  readonly onActiveCardChange: (cardId: string) => void;
}

export function CreditCardsSection({
  cards,
  activeBill,
  activeCardLimit,
  activeCardBillTotal,
  activeCardTab,
  isLoading,
  onActiveCardChange,
}: CreditCardsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<CreditCardGridFilter | null>(null);
  const transactionsScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setActiveFilter(null);
  }, [activeCardTab]);

  const debitTransactions = useMemo(() => {
    if (!activeBill?.transactions || activeBill.transactions.length === 0) {
      return [];
    }

    return activeBill.transactions.filter(isDebitTransaction);
  }, [activeBill?.transactions]);

  const filterMenuSource = useMemo(() => {
    if (!activeFilter) {
      return debitTransactions;
    }

    return filterCreditCardTransactions(debitTransactions, activeFilter);
  }, [activeFilter, debitTransactions]);

  const { columnFilters, columnFilterUi, columnFilterPortal } = useCreditCardColumnFilters({
    filterMenuSource,
    resetKey: activeCardTab,
    scrollContainerRef: transactionsScrollRef,
  });

  const columnFilteredTransactions = useMemo(() => {
    const filtered = applyCreditCardColumnFilters(filterMenuSource, columnFilters);
    return [...filtered].sort(sortCreditCardTransactionsByDateDesc);
  }, [columnFilters, filterMenuSource]);

  const { finishingTransactions, otherTransactions } = useMemo(
    () => splitCreditCardTransactions(columnFilteredTransactions),
    [columnFilteredTransactions],
  );

  const totals = useMemo(() => calculateCreditCardTotals(debitTransactions), [debitTransactions]);

  const handleFilterToggle = useCallback((filter: CreditCardGridFilter) => {
    setActiveFilter((current) => (current === filter ? null : filter));
  }, []);

  const tableProps = useMemo(
    () => ({
      columns: CREDIT_CARD_TABLE_COLUMNS,
      keyExtractor: (item: CreditCardBillTransaction) => item.id,
      renderCell: renderCreditCardTableCell,
      columnFilter: columnFilterUi,
    }),
    [columnFilterUi],
  );

  if (isLoading) {
    return (
      <div className="flex min-h-[20rem] items-center justify-center">
        <SectionLoader color="violet" />
      </div>
    );
  }

  const hasColumnFilterEmptyState =
    columnFilteredTransactions.length === 0 && debitTransactions.length > 0;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6 mb-4 sm:mb-6">
          <CardStat label="Limite do cartão" value={activeCardLimit} highlight disabled />
          <CardStat
            label="Fatura"
            value={activeCardBillTotal}
            negative
            onClick={() => handleFilterToggle('all')}
            isActive={activeFilter === 'all'}
          />
          <CardStat
            label="Parcelado"
            value={totals.totalParcelado}
            onClick={() => handleFilterToggle('installment')}
            isActive={activeFilter === 'installment'}
          />
          <CardStat
            label="Crédito à vista"
            value={totals.totalVista}
            onClick={() => handleFilterToggle('cash')}
            isActive={activeFilter === 'all' ? false : activeFilter === 'cash'}
          />
          <CardStat
            label="Finalizando"
            value={totals.totalFinalizando}
            highlight={totals.totalFinalizando > 0}
            onClick={() => handleFilterToggle('finishing')}
            isActive={activeFilter === 'finishing'}
          />
        </div>

        {activeBill ? (
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-3">
            Vencimento:{' '}
            <span className="font-medium text-text dark:text-text-dark">
              {formatDate(activeBill.dueDate)}
            </span>
          </p>
        ) : null}

        <div className="flex flex-wrap gap-2 mb-4">
          {cards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onActiveCardChange(card.id)}
              className={`px-3 py-1.5 rounded font-medium border transition-colors text-xs ${getCreditCardButtonClass(card, activeCardTab === card.id)}`}
            >
              <div className="flex items-center gap-1">
                <CreditCardBrandIcon brand={card.brand} />
                {card.name}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div
        ref={transactionsScrollRef}
        className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1"
        data-testid="credit-card-transactions-scroll"
      >
        {debitTransactions.length === 0 ? (
          <EmptyState message="Nenhuma transação de cartão neste período." />
        ) : hasColumnFilterEmptyState ? (
          <EmptyState message="Nenhuma transação para este filtro." />
        ) : activeFilter ? (
          <div>
            <GroupHeader
              title={CREDIT_CARD_KPI_LABELS[activeFilter]}
              count={columnFilteredTransactions.length}
              total={sumCreditCardTransactions(columnFilteredTransactions)}
              color={getCreditCardKpiGroupColor(activeFilter)}
            />
            <GroupContainer color={getCreditCardKpiGroupColor(activeFilter)}>
              <SectionTable {...tableProps} data={columnFilteredTransactions} />
            </GroupContainer>
          </div>
        ) : (
          <div className="space-y-6">
            {finishingTransactions.length > 0 ? (
              <div>
                <GroupHeader
                  title="Parcelas Finalizando"
                  count={finishingTransactions.length}
                  total={sumCreditCardTransactions(finishingTransactions)}
                  color="emerald"
                />
                <GroupContainer color="emerald">
                  <SectionTable {...tableProps} data={finishingTransactions} />
                </GroupContainer>
              </div>
            ) : null}

            {otherTransactions.length > 0 ? (
              <div>
                <GroupHeader
                  title="Outras Compras"
                  count={otherTransactions.length}
                  total={sumCreditCardTransactions(otherTransactions)}
                  color="gray"
                />
                <GroupContainer color="gray">
                  <SectionTable {...tableProps} data={otherTransactions} />
                </GroupContainer>
              </div>
            ) : null}
          </div>
        )}
      </div>
      {columnFilterPortal}
    </div>
  );
}
