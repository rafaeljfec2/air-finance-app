import type { Receivable } from '@/types/budget';
import { isFinishingInstallment } from '@/utils/installment.utils';

import { sortByDueDateAsc } from './sortByDueDateAsc';

export function sortReceivablesForBudgetCard(receivables: readonly Receivable[]): Receivable[] {
  const finishing: Receivable[] = [];
  const other: Receivable[] = [];

  receivables.forEach((receivable) => {
    if (isFinishingInstallment(receivable.description)) {
      finishing.push(receivable);
    } else {
      other.push(receivable);
    }
  });

  return [...sortByDueDateAsc(finishing), ...sortByDueDateAsc(other)];
}
