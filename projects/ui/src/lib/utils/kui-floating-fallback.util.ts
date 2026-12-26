/** Side of the anchor a floating panel stands on. */
type FloatingSide = 'top' | 'bottom' | 'left' | 'right';

/** Alignment of a floating panel along its anchor. */
type FloatingAlign = 'start' | 'center' | 'end';

/** The place a panel asks for. */
export interface KuiFloatingRequest<A extends FloatingAlign> {
  readonly side: FloatingSide;
  readonly align: A;

  /** Every alignment the panel knows, in the order in which it tries them. */
  readonly aligns: readonly A[];

  /** Distance between the anchor and the panel. */
  readonly gap: number;
}

/** The place a panel gets. */
export interface KuiFloatingPlace<A extends FloatingAlign> {
  readonly side: FloatingSide;
  readonly align: A;

  /** Horizontal move, in pixels, that keeps a panel without a fitting alignment on the screen. */
  readonly shift: number;
}

/** Space kept between a moved panel and the edge of the screen, in pixels. */
const VIEWPORT_MARGIN = 8;

/**
 * Chooses the place of a panel that would leave the screen sideways. CDK measures the panel before
 * the transform that aligns it, so it cannot see that. A panel that fits keeps its place. Otherwise
 * a panel above or below its anchor takes another alignment, and a panel beside its anchor takes the
 * other side, or goes below when neither side has room. Whether it stands above or below is still up
 * to CDK. `wrapper` is the element that carries the transform.
 *
 * The overlay pane ends at the edge of the screen, so a panel that moves back over its anchor would
 * keep the width it had beside the edge. The wrapper of such a panel gets a width of its own.
 */
export function placeFloatingPanel<A extends FloatingAlign>(
  wrapper: HTMLElement,
  anchor: Element,
  viewportWidth: number,
  request: KuiFloatingRequest<A>,
): KuiFloatingPlace<A> {
  // Content is shorter while it is measured on one line, which moves a scrolled panel.
  const scrolled = Array.from(wrapper.querySelectorAll('*'))
    .filter((element) => element.scrollTop > 0)
    .map((element) => ({ element, scrollTop: element.scrollTop }));

  const place = choosePlace(wrapper, anchor, viewportWidth, request);
  for (const { element, scrollTop } of scrolled) element.scrollTop = scrollTop;

  return place;
}

function choosePlace<A extends FloatingAlign>(
  wrapper: HTMLElement,
  anchor: Element,
  viewportWidth: number,
  { side, align, aligns, gap }: KuiFloatingRequest<A>,
): KuiFloatingPlace<A> {
  const { left, right } = anchor.getBoundingClientRect();
  const { natural, smallest } = measureWidths(wrapper);
  // The pane begins at the anchor point and ends at the edge of the screen, which narrows the panel.
  const narrowed = (from: number): number =>
    Math.max(smallest, Math.min(natural, viewportWidth - from));
  const anchorPoint = (at: FloatingAlign): number =>
    at === 'start' ? left : at === 'end' ? right : (left + right) / 2;
  const startOf = (at: FloatingAlign, width: number): number =>
    anchorPoint(at) - (at === 'start' ? 0 : at === 'end' ? width : width / 2);
  const fits = (at: FloatingAlign, width: number): boolean => {
    const start = startOf(at, width);
    return start >= 0 && start + width <= viewportWidth;
  };
  const kept = { side, align, shift: 0 };
  setWidth(wrapper, null);

  if (side === 'left' || side === 'right') {
    const hasRoom = {
      left: left - gap - narrowed(left) >= 0,
      right: right + gap + natural <= viewportWidth,
    };
    const other = side === 'left' ? 'right' : 'left';
    if (hasRoom[side]) return kept;
    if (hasRoom[other]) return { ...kept, side: other };
  } else if (fits(align, narrowed(anchorPoint(align)))) {
    return kept;
  }

  const vertical = side === 'top' ? 'top' : 'bottom';
  const fitting = [align, ...aligns].find((at) => fits(at, natural));
  if (fitting) {
    setWidth(wrapper, `${natural}px`);
    return { side: vertical, align: fitting, shift: 0 };
  }

  const width = Math.max(smallest, Math.min(natural, viewportWidth - 2 * VIEWPORT_MARGIN));
  const start = Math.max(
    VIEWPORT_MARGIN,
    Math.min(startOf(aligns[0], width), viewportWidth - VIEWPORT_MARGIN - width),
  );
  setWidth(wrapper, `${width}px`);
  return {
    side: vertical,
    align: aligns[0],
    shift: Math.round(start - startOf(aligns[0], width)),
  };
}

/** The width of the content on one line, up to its own limits, and the width it cannot go below. */
function measureWidths(wrapper: HTMLElement): { natural: number; smallest: number } {
  const measure = (width: string): number => {
    setWidth(wrapper, width);
    return Math.ceil(wrapper.getBoundingClientRect().width);
  };

  return { natural: measure('max-content'), smallest: measure('min-content') };
}

/** Gives the wrapper a width that the pane does not narrow, or takes it away. */
function setWidth(wrapper: HTMLElement, width: string | null): void {
  wrapper.style.flex = width ? 'none' : '';
  wrapper.style.width = width ?? '';
}
