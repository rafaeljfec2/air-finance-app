import { describe, expect, it } from 'vitest';

import type { Receivable } from '@/types/budget';

import { sortReceivablesForBudgetCard } from './sortReceivablesForBudgetCard';

describe('sortReceivablesForBudgetCard', () => {
  it('places finishing installments before other receivables, each group by due date', () => {
    const receivables: Receivable[] = [
      {
        id: 'other-late',
        description: 'OUTSERA',
        value: 1,
        dueDate: '2027-01-20',
        status: 'PENDING',
      },
      {
        id: 'finish-late',
        description: 'Parcela 3/3',
        value: 2,
        dueDate: '2027-01-18',
        status: 'PENDING',
      },
      {
        id: 'other-early',
        description: 'PAYIP',
        value: 3,
        dueDate: '2027-01-05',
        status: 'PENDING',
      },
      {
        id: 'finish-early',
        description: 'AIRBNB 6/6',
        value: 4,
        dueDate: '2027-01-10',
        status: 'PENDING',
      },
    ];

    expect(sortReceivablesForBudgetCard(receivables).map((item) => item.id)).toEqual([
      'finish-early',
      'finish-late',
      'other-early',
      'other-late',
    ]);
  });
});
