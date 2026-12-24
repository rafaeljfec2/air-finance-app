import { describe, expect, it } from 'vitest';

import type { Payable } from '@/types/budget';

import { sortPayablesForBudgetCard } from './sortPayablesForBudgetCard';

describe('sortPayablesForBudgetCard', () => {
  it('places credit card payables before recurring, each group by due date', () => {
    const payables: Payable[] = [
      {
        id: 'rec-late',
        description: 'ALUGUEL',
        value: 1,
        dueDate: '2027-01-25',
        status: 'PENDING',
        type: 'recurring',
      },
      {
        id: 'card-early',
        description: 'FATURA',
        value: 2,
        dueDate: '2027-01-08',
        status: 'PENDING',
        type: 'credit_card',
      },
      {
        id: 'rec-early',
        description: 'TCross',
        value: 3,
        dueDate: '2027-01-03',
        status: 'PENDING',
        type: 'recurring',
      },
    ];

    expect(sortPayablesForBudgetCard(payables).map((item) => item.id)).toEqual([
      'card-early',
      'rec-early',
      'rec-late',
    ]);
  });
});
