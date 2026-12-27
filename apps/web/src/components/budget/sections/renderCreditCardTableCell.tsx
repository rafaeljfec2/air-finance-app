import type { ReactNode } from 'react';

import { BadgeStatus } from '@/components/budget';
import type { TableColumn } from '@/components/budget/shared';
import { formatDate } from '@/utils/date';
import { formatCurrency } from '@/utils/formatters';

import type { CreditCardBillTransaction } from './creditCardsSection.utils';

export function renderCreditCardTableCell(
  item: CreditCardBillTransaction,
  column: TableColumn,
): ReactNode {
  switch (column.key) {
    case 'date':
      return (
        <span className="text-gray-500 dark:text-gray-400 whitespace-nowrap">
          {formatDate(item.date)}
        </span>
      );
    case 'description':
      return <span className="text-text dark:text-text-dark break-words">{item.description}</span>;
    case 'category':
      return (
        <BadgeStatus status={item.category === 'Parcelado' ? 'success' : 'default'}>
          {item.category}
        </BadgeStatus>
      );
    case 'value':
      return (
        <span className="font-medium whitespace-nowrap text-text dark:text-text-dark">
          {formatCurrency(item.value)}
        </span>
      );
    default:
      return null;
  }
}
