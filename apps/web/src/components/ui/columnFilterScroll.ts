export function getScrollableAncestors(element: HTMLElement): HTMLElement[] {
  const ancestors: HTMLElement[] = [];
  let parent = element.parentElement;

  while (parent) {
    const style = window.getComputedStyle(parent);
    const overflowY = style.overflowY;
    const overflowX = style.overflowX;
    if (
      overflowY === 'auto' ||
      overflowY === 'scroll' ||
      overflowY === 'overlay' ||
      overflowX === 'auto' ||
      overflowX === 'scroll' ||
      overflowX === 'overlay'
    ) {
      ancestors.push(parent);
    }
    parent = parent.parentElement;
  }

  return ancestors;
}

export function resolveColumnFilterPortalContainer(anchor: HTMLElement): HTMLElement {
  return getScrollableAncestors(anchor)[0] ?? document.body;
}

export function subscribeColumnFilterPositionUpdates(
  anchor: HTMLElement,
  onUpdate: () => void,
  extraScrollRoots: readonly HTMLElement[] = [],
): () => void {
  let rafId = 0;

  const scheduleUpdate = () => {
    if (rafId !== 0) {
      return;
    }
    rafId = window.requestAnimationFrame(() => {
      rafId = 0;
      onUpdate();
    });
  };

  const scrollRoots = new Set<HTMLElement>([
    ...extraScrollRoots,
    ...getScrollableAncestors(anchor),
  ]);

  window.addEventListener('scroll', scheduleUpdate, true);
  window.addEventListener('resize', scheduleUpdate);
  scrollRoots.forEach((element) => {
    element.addEventListener('scroll', scheduleUpdate, { passive: true });
  });

  const resizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleUpdate) : null;
  resizeObserver?.observe(anchor);
  scrollRoots.forEach((element) => resizeObserver?.observe(element));

  return () => {
    window.removeEventListener('scroll', scheduleUpdate, true);
    window.removeEventListener('resize', scheduleUpdate);
    scrollRoots.forEach((element) => {
      element.removeEventListener('scroll', scheduleUpdate);
    });
    resizeObserver?.disconnect();
    if (rafId !== 0) {
      window.cancelAnimationFrame(rafId);
    }
  };
}
