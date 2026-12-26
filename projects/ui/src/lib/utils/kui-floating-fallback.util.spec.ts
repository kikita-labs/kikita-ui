import { type KuiFloatingRequest, placeFloatingPanel } from './kui-floating-fallback.util';

type Align = 'start' | 'center' | 'end';

const aligns = ['start', 'end', 'center'] as const;

describe('placeFloatingPanel', () => {
  it.each([
    ['start', 10],
    ['center', 150],
    ['end', 280],
  ] as const)('keeps a panel that fits at the %s alignment', (align, left) => {
    const wrapper = createWrapper(100);

    expect(place(wrapper, { left, width: 20 }, { side: 'bottom', align })).toEqual({
      side: 'bottom',
      align,
      shift: 0,
    });
    expect(wrapper.style.width).toBe('');
  });

  it('keeps a panel that the edge of the screen narrows', () => {
    const wrapper = createWrapper(300, 100);

    expect(place(wrapper, { left: 100, width: 50 }, { side: 'top', align: 'start' })).toEqual({
      side: 'top',
      align: 'start',
      shift: 0,
    });
    expect(wrapper.style.width).toBe('');
  });

  it.each([
    ['end', 'start', 10],
    ['center', 'start', 10],
    ['start', 'end', 260],
    ['center', 'end', 260],
  ] as const)('moves a panel from the %s to the %s alignment', (align, expected, left) => {
    const wrapper = createWrapper(160);

    expect(place(wrapper, { left, width: 50 }, { side: 'top', align })).toEqual({
      side: 'top',
      align: expected,
      shift: 0,
    });
    expect(wrapper.style.width).toBe('160px');
  });

  it.each([
    ['left', 'right', 10],
    ['right', 'left', 260],
  ] as const)('moves a panel from the %s to the %s', (side, expected, left) => {
    expect(place(createWrapper(160), { left, width: 50 }, { side, align: 'center' })).toEqual({
      side: expected,
      align: 'center',
      shift: 0,
    });
  });

  it('puts a panel without room on the left and the right below its anchor', () => {
    expect(
      place(createWrapper(160), { left: 100, width: 120 }, { side: 'left', align: 'center' }),
    ).toEqual({ side: 'bottom', align: 'center', shift: 0 });
  });

  it('keeps a panel that fits at no alignment inside the screen', () => {
    const wrapper = createWrapper(300);

    expect(place(wrapper, { left: 100, width: 40 }, { side: 'bottom', align: 'end' })).toEqual({
      side: 'bottom',
      align: 'start',
      shift: -88,
    });
    expect(wrapper.style.width).toBe('300px');
  });

  it('keeps the start edge of a panel that is wider than the screen in reach', () => {
    const wrapper = createWrapper(500, 400);

    expect(place(wrapper, { left: 150, width: 40 }, { side: 'bottom', align: 'end' })).toEqual({
      side: 'bottom',
      align: 'start',
      shift: -142,
    });
    expect(wrapper.style.width).toBe('400px');
  });

  it('keeps the scroll position of the content', () => {
    const wrapper = createWrapper(160);
    const content = document.createElement('div');
    wrapper.append(content);
    content.scrollTop = 40;
    const measure = wrapper.getBoundingClientRect.bind(wrapper);
    wrapper.getBoundingClientRect = () => {
      content.scrollTop = 0;
      return measure();
    };

    place(wrapper, { left: 10, width: 50 }, { side: 'bottom', align: 'start' });

    expect(content.scrollTop).toBe(40);
  });
});

function place(
  wrapper: HTMLElement,
  { left, width }: { left: number; width: number },
  { side, align }: Pick<KuiFloatingRequest<Align>, 'side' | 'align'>,
) {
  const anchor = document.createElement('button');
  anchor.getBoundingClientRect = () => new DOMRect(left, 0, width, 20);
  return placeFloatingPanel<Align>(wrapper, anchor, 320, { side, align, aligns, gap: 4 });
}

/** A wrapper whose content is `natural` wide on one line and at least `smallest` wide. */
function createWrapper(natural: number, smallest = natural): HTMLElement {
  const wrapper = document.createElement('div');
  wrapper.getBoundingClientRect = () =>
    new DOMRect(0, 0, wrapper.style.width === 'min-content' ? smallest : natural, 20);
  return wrapper;
}
