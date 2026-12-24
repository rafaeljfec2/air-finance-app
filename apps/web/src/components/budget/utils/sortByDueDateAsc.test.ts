import { describe, expect, it } from 'vitest';

import type { Payable, Receivable } from '@/types/budget';

import { sortByDueDateAsc } from './sortByDueDateAsc';

describe('sortByDueDateAsc', () => {
  it('sorts receivables by due date ascending', () => {
    const receivables: Receivable[] = [
      {
        id: 'late',
        description: 'Late',
        value: 1,
        dueDate: '2027-01-20',
        status: 'PENDING',
      },
      {
        id: 'early',
        description: 'Early',
        value: 2,
        dueDate: '2027-01-05',
        status: 'PENDING',
      },
      {
        id: 'mid',
        description: 'Mid',
        value: 3,
        dueDate: '2027-01-12',
        status: 'PENDING',
      },
    ];

    expect(sortByDueDateAsc(receivables).map((r) => r.id)).toEqual(['early', 'mid', 'late']);
  });

  it('does not mutate the input array', () => {
    const payables: Payable[] = [
      {
        id: 'b',
        description: 'B',
        value: 1,
        dueDate: '2027-02-01',
        status: 'PENDING',
        type: 'recurring',
      },
      {
        id: 'a',
        description: 'A',
        value: 2,
        dueDate: '2027-01-01',
        status: 'PENDING',
        type: 'recurring',
      },
    ];

    const copy = [...payables];
    sortByDueDateAsc(payables);

    expect(payables).toEqual(copy);
  });
});
