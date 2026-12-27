import { describe, expect, it } from 'vitest';

import {
  COLUMN_FILTER_MENU_WIDTH,
  computeColumnFilterMenuPosition,
  computeColumnFilterMenuPositionForPortal,
  computeColumnFilterMenuPositionInScrollContainer,
} from './columnFilterPosition';

function mockRect(overrides: Partial<DOMRect>): DOMRect {
  return {
    bottom: 100,
    left: 200,
    right: 280,
    top: 80,
    width: 80,
    height: 20,
    x: 200,
    y: 80,
    toJSON: () => ({}),
    ...overrides,
  } as DOMRect;
}

describe('computeColumnFilterMenuPosition', () => {
  it('places the menu below the anchor for left-aligned columns', () => {
    const position = computeColumnFilterMenuPosition(
      mockRect({ left: 100, right: 130, bottom: 50 }),
      {
        columnAlign: 'left',
        viewportWidth: 400,
      },
    );

    expect(position).toEqual({ top: 54, left: 100 });
  });

  it('right-aligns the menu under the anchor for right-aligned columns', () => {
    const position = computeColumnFilterMenuPosition(
      mockRect({ left: 300, right: 340, bottom: 50 }),
      {
        columnAlign: 'right',
        viewportWidth: 400,
      },
    );

    expect(position.left).toBe(340 - COLUMN_FILTER_MENU_WIDTH);
    expect(position.top).toBe(54);
  });

  it('clamps the menu inside the viewport', () => {
    const position = computeColumnFilterMenuPosition(
      mockRect({ left: 2, right: 30, bottom: 50, width: 28 }),
      { columnAlign: 'left', viewportWidth: 320 },
    );

    expect(position.left).toBeGreaterThanOrEqual(8);
    expect(position.left + COLUMN_FILTER_MENU_WIDTH).toBeLessThanOrEqual(312);
  });
});

describe('computeColumnFilterMenuPositionInScrollContainer', () => {
  it('keeps the same document offset when the scroll container scrollTop changes', () => {
    const anchor = document.createElement('button');
    const container = document.createElement('div');

    Object.defineProperty(container, 'clientWidth', { value: 600 });
    Object.defineProperty(container, 'scrollLeft', { value: 0, writable: true });
    Object.defineProperty(container, 'scrollTop', { value: 0, writable: true });

    anchor.getBoundingClientRect = () =>
      mockRect({ left: 120, right: 150, bottom: 210, top: 190, width: 30 });
    container.getBoundingClientRect = () =>
      mockRect({ left: 100, top: 100, right: 700, bottom: 500, width: 600, height: 400 });

    const initial = computeColumnFilterMenuPositionInScrollContainer(anchor, container, 'left');

    container.scrollTop = 80;
    anchor.getBoundingClientRect = () =>
      mockRect({ left: 120, right: 150, bottom: 130, top: 110, width: 30 });

    const afterScroll = computeColumnFilterMenuPositionInScrollContainer(anchor, container, 'left');

    expect(afterScroll.top).toBe(initial.top);
    expect(afterScroll.left).toBe(initial.left);
  });
});

describe('computeColumnFilterMenuPositionForPortal', () => {
  it('uses fixed strategy for document.body', () => {
    const anchor = document.createElement('button');
    anchor.getBoundingClientRect = () => mockRect({ left: 50, right: 80, bottom: 40 });

    const computed = computeColumnFilterMenuPositionForPortal(anchor, document.body, 'left');

    expect(computed.strategy).toBe('fixed');
    expect(computed.top).toBe(44);
  });
});
