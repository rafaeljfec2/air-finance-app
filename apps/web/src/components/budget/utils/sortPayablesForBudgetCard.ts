import type { Payable } from '@/types/budget';

import { sortByDueDateAsc } from './sortByDueDateAsc';

export function sortPayablesForBudgetCard(payables: readonly Payable[]): Payable[] {
  const creditCards: Payable[] = [];
  const recurring: Payable[] = [];

  payables.forEach((payable) => {
    if (payable.type === 'credit_card') {
      creditCards.push(payable);
    } else {
      recurring.push(payable);
    }
  });

  return [...sortByDueDateAsc(creditCards), ...sortByDueDateAsc(recurring)];
}
