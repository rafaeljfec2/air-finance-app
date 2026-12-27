export const COLUMN_FILTER_MENU_WIDTH = 224;

export type ColumnFilterMenuAlign = 'left' | 'center' | 'right';

interface ComputeColumnFilterMenuPositionOptions {
  readonly columnAlign: ColumnFilterMenuAlign;
  readonly viewportWidth: number;
  readonly menuWidth?: number;
}

export function computeColumnFilterMenuPosition(
  anchorRect: DOMRect,
  options: ComputeColumnFilterMenuPositionOptions,
): { readonly top: number; readonly left: number } {
  const menuWidth = options.menuWidth ?? COLUMN_FILTER_MENU_WIDTH;
  const viewportMargin = 8;
  const offsetBelow = 4;

  let left = anchorRect.left;

  if (options.columnAlign === 'right') {
    left = anchorRect.right - menuWidth;
  } else if (options.columnAlign === 'center') {
    left = anchorRect.left + anchorRect.width / 2 - menuWidth / 2;
  }

  const maxLeft = options.viewportWidth - menuWidth - viewportMargin;
  left = Math.min(Math.max(viewportMargin, left), maxLeft);

  return {
    top: anchorRect.bottom + offsetBelow,
    left,
  };
}

export function computeColumnFilterMenuPositionFromElement(
  anchor: HTMLElement,
  columnAlign: ColumnFilterMenuAlign,
): { readonly top: number; readonly left: number } {
  return computeColumnFilterMenuPosition(anchor.getBoundingClientRect(), {
    columnAlign,
    viewportWidth: window.innerWidth,
  });
}

export type ColumnFilterMenuPositionStrategy = 'fixed' | 'absolute';

export interface ColumnFilterMenuComputedPosition {
  readonly top: number;
  readonly left: number;
  readonly strategy: ColumnFilterMenuPositionStrategy;
}

function clampHorizontalLeft(
  left: number,
  menuWidth: number,
  minBound: number,
  maxBound: number,
): number {
  const margin = 8;
  const minLeft = minBound + margin;
  const maxLeft = maxBound - menuWidth - margin;
  return Math.min(Math.max(minLeft, left), maxLeft);
}

export function computeColumnFilterMenuPositionInScrollContainer(
  anchor: HTMLElement,
  scrollContainer: HTMLElement,
  columnAlign: ColumnFilterMenuAlign,
  menuWidth: number = COLUMN_FILTER_MENU_WIDTH,
): { readonly top: number; readonly left: number } {
  const anchorRect = anchor.getBoundingClientRect();
  const containerRect = scrollContainer.getBoundingClientRect();
  const offsetBelow = 4;

  let left = anchorRect.left - containerRect.left + scrollContainer.scrollLeft;

  if (columnAlign === 'right') {
    left = anchorRect.right - containerRect.left + scrollContainer.scrollLeft - menuWidth;
  } else if (columnAlign === 'center') {
    left =
      anchorRect.left -
      containerRect.left +
      scrollContainer.scrollLeft +
      anchorRect.width / 2 -
      menuWidth / 2;
  }

  left = clampHorizontalLeft(left, menuWidth, 0, scrollContainer.clientWidth);

  const top = anchorRect.bottom - containerRect.top + scrollContainer.scrollTop + offsetBelow;

  return { top, left };
}

export function computeColumnFilterMenuPositionForPortal(
  anchor: HTMLElement,
  portalContainer: HTMLElement,
  columnAlign: ColumnFilterMenuAlign,
): ColumnFilterMenuComputedPosition {
  if (portalContainer === document.body) {
    return {
      ...computeColumnFilterMenuPositionFromElement(anchor, columnAlign),
      strategy: 'fixed',
    };
  }

  return {
    ...computeColumnFilterMenuPositionInScrollContainer(anchor, portalContainer, columnAlign),
    strategy: 'absolute',
  };
}
