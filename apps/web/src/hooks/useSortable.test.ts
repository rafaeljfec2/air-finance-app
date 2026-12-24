import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useSortable } from './useSortable';

describe('useSortable', () => {
  it('sorts string fields ascending and descending', () => {
    const { result } = renderHook(() => useSortable<'name'>());

    act(() => {
      result.current.handleSort('name');
    });

    const rows = [{ name: 'Bravo' }, { name: 'Alpha' }, { name: 'Charlie' }];
    expect(result.current.sortData(rows).map((row) => row.name)).toEqual([
      'Alpha',
      'Bravo',
      'Charlie',
    ]);

    act(() => {
      result.current.handleSort('name');
    });

    expect(result.current.sortData(rows).map((row) => row.name)).toEqual([
      'Charlie',
      'Bravo',
      'Alpha',
    ]);
  });
});
