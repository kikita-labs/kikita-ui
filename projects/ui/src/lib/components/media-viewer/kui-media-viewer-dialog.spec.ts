import type { TemplateRef } from '@angular/core';
import { Component, signal, viewChild } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { describe, expect, it, vi } from 'vitest';

import { KUI_DIALOG_CONTEXT } from '../dialog/kui-dialog-context.token';
import type {
  KuiMediaViewerActionsContext,
  KuiMediaViewerData,
  KuiMediaViewerItem,
} from './kui-media-viewer.types';
import { KuiMediaViewerDialog } from './kui-media-viewer-dialog';

const ITEMS: readonly KuiMediaViewerItem[] = [
  { id: 'a', src: '/a.jpg', alt: 'Photo A' },
  { id: 'b', src: '/b.jpg', alt: 'Photo B' },
  { id: 'c', src: '/c.jpg', alt: 'Photo C' },
];

function create(
  data: Partial<KuiMediaViewerData> = {},
  close = vi.fn(),
): ComponentFixture<KuiMediaViewerDialog> {
  TestBed.configureTestingModule({
    providers: [
      {
        provide: KUI_DIALOG_CONTEXT,
        useValue: {
          data: { items: ITEMS, ...data },
          closable: false,
          appearance: 'default',
          close,
        },
      },
    ],
  });

  const fixture = TestBed.createComponent(KuiMediaViewerDialog);
  fixture.detectChanges();
  return fixture;
}

@Component({
  template: `
    <ng-template #actions let-photo let-index="index">
      <button type="button" class="own" (click)="clicked.set(photo.id)">
        {{ index }}: {{ photo.alt }}
      </button>
    </ng-template>
  `,
})
class ActionsHost {
  readonly clicked = signal('');
  readonly actions = viewChild.required<TemplateRef<KuiMediaViewerActionsContext>>('actions');
}

function createActionsHost(): ActionsHost {
  const host = TestBed.createComponent(ActionsHost);
  host.detectChanges();
  return host.componentInstance;
}

describe('KuiMediaViewerDialog', () => {
  it('renders a hidden title with the current position for aria-labelledby', () => {
    const fixture = create({ index: 1 });

    const title: HTMLElement = fixture.nativeElement.querySelector('.kui-dialog-title');
    expect(title.textContent).toContain('2 of 3');
  });

  it('clamps an out-of-range initial index', () => {
    const fixture = create({ index: 99 });

    const counter: HTMLElement = fixture.nativeElement.querySelector('.kui-media-viewer__counter');
    expect(counter.textContent?.trim()).toBe('3 / 3');
  });

  it('calls onIndexChange on open and on navigation', () => {
    const onIndexChange = vi.fn();
    const fixture = create({ onIndexChange });

    expect(onIndexChange).toHaveBeenCalledWith(0);

    const next: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.kui-media-viewer__nav--next',
    );
    next.click();
    fixture.detectChanges();

    expect(onIndexChange).toHaveBeenCalledWith(1);
  });

  it('disables Previous on the first photo and Next on the last', () => {
    const fixture = create();

    const prev: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.kui-media-viewer__nav--prev',
    );
    const next: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.kui-media-viewer__nav--next',
    );
    expect(prev.disabled).toBe(true);
    expect(next.disabled).toBe(false);

    next.click();
    next.click();
    fixture.detectChanges();

    expect(next.disabled).toBe(true);
    expect(prev.disabled).toBe(false);
  });

  it('does not loop past either boundary via keyboard', () => {
    const fixture = create();
    const host: HTMLElement = fixture.nativeElement;

    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.kui-media-viewer__counter').textContent?.trim(),
    ).toBe('1 / 3');

    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.kui-media-viewer__counter').textContent?.trim(),
    ).toBe('3 / 3');

    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.kui-media-viewer__counter').textContent?.trim(),
    ).toBe('3 / 3');

    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
    fixture.detectChanges();
    expect(
      fixture.nativeElement.querySelector('.kui-media-viewer__counter').textContent?.trim(),
    ).toBe('1 / 3');
  });

  it('closes through the dialog context when Close is clicked', () => {
    const close = vi.fn();
    const fixture = create({}, close);

    const closeBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
      '.kui-media-viewer__close',
    );
    closeBtn.click();

    expect(close).toHaveBeenCalled();
  });

  it('caps zoom in at maxZoom and zoom out at 1, resetting pan at 1', () => {
    const fixture = create({ maxZoom: 1.5, zoomStep: 0.5 });

    const zoomButtons = fixture.nativeElement.querySelectorAll(
      '.kui-media-viewer__toolbar-actions button',
    );
    const zoomOutBtn: HTMLButtonElement = zoomButtons[0];
    const zoomInBtn: HTMLButtonElement = zoomButtons[1];

    expect(zoomOutBtn.disabled).toBe(true);

    zoomInBtn.click();
    fixture.detectChanges();
    expect(zoomInBtn.disabled).toBe(true);

    zoomOutBtn.click();
    fixture.detectChanges();
    expect(zoomOutBtn.disabled).toBe(true);
  });

  it('shows a skeleton until the photo loads, then reveals it', () => {
    const fixture = create();

    expect(fixture.nativeElement.querySelector('[kuiSkeleton]')).not.toBeNull();

    const img: HTMLImageElement = fixture.nativeElement.querySelector('.kui-media-viewer__image');
    img.dispatchEvent(new Event('load'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[kuiSkeleton]')).toBeNull();
    expect(img.classList.contains('kui-media-viewer__image--hidden')).toBe(false);
  });

  it('shows an empty state when the photo fails to load', () => {
    const fixture = create();

    const img: HTMLImageElement = fixture.nativeElement.querySelector('.kui-media-viewer__image');
    img.dispatchEvent(new Event('error'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('kui-empty-state')).not.toBeNull();
  });

  it('falls back to src as the item key when id is omitted', () => {
    const fixture = create({
      items: [
        { src: '/no-id-a.jpg', alt: 'A' },
        { src: '/no-id-b.jpg', alt: 'B' },
      ],
    });

    const img: HTMLImageElement = fixture.nativeElement.querySelector('.kui-media-viewer__image');
    img.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[kuiSkeleton]')).toBeNull();

    // Navigating away and back must not lose the per-src load state keyed without an id.
    fixture.nativeElement.querySelector('.kui-media-viewer__nav--next').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[kuiSkeleton]')).not.toBeNull();

    fixture.nativeElement.querySelector('.kui-media-viewer__nav--prev').click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[kuiSkeleton]')).toBeNull();
  });

  it('hides the thumbnail strip, counter, and Prev/Next for a single-photo gallery', () => {
    const fixture = create({ items: [ITEMS[0]] });

    expect(fixture.nativeElement.querySelector('.kui-media-viewer__strip')).toBeNull();
    expect(fixture.nativeElement.querySelector('.kui-media-viewer__counter')).toBeNull();
    expect(fixture.nativeElement.querySelector('.kui-media-viewer__nav--prev')).toBeNull();
    expect(fixture.nativeElement.querySelector('.kui-media-viewer__nav--next')).toBeNull();

    const title: HTMLElement = fixture.nativeElement.querySelector('.kui-dialog-title');
    expect(title.textContent?.trim()).toBe('Photo viewer');
  });

  it('shows an empty state without navigation for an empty gallery', () => {
    const onIndexChange = vi.fn();
    const fixture = create({ items: [], onIndexChange });
    const element: HTMLElement = fixture.nativeElement;

    expect(element.querySelector('kui-empty-state')?.textContent).toContain('No photos');
    expect(element.querySelector('img')).toBeNull();
    expect(element.querySelectorAll('.kui-media-viewer__nav')).toHaveLength(0);
    expect(onIndexChange).not.toHaveBeenCalled();
  });

  it('navigates by clicking a thumbnail', () => {
    const fixture = create();

    const thumbs: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll(
      '.kui-media-viewer__thumb',
    );
    thumbs[2].click();
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('.kui-media-viewer__counter').textContent?.trim(),
    ).toBe('3 / 3');
    expect(thumbs[2].getAttribute('aria-current')).toBe('true');
  });

  it('zooms in/out with the wheel and disables the toolbar buttons at the bounds', () => {
    const fixture = create({ maxZoom: 1.5, zoomStep: 0.5 });
    const frame: HTMLElement = fixture.nativeElement.querySelector('.kui-media-viewer__frame');
    const zoomButtons = fixture.nativeElement.querySelectorAll(
      '.kui-media-viewer__toolbar-actions button',
    );
    const zoomOutBtn: HTMLButtonElement = zoomButtons[0];
    const zoomInBtn: HTMLButtonElement = zoomButtons[1];

    frame.dispatchEvent(new WheelEvent('wheel', { deltaY: -100 }));
    fixture.detectChanges();
    expect(zoomInBtn.disabled).toBe(true);

    frame.dispatchEvent(new WheelEvent('wheel', { deltaY: 100 }));
    fixture.detectChanges();
    expect(zoomOutBtn.disabled).toBe(true);
  });

  it('pans a zoomed-in photo by dragging, clamped to the pan limit', () => {
    const fixture = create();
    const frame: HTMLElement = fixture.nativeElement.querySelector('.kui-media-viewer__frame');
    const img: HTMLImageElement = fixture.nativeElement.querySelector('.kui-media-viewer__image');
    const zoomInBtn: HTMLButtonElement = fixture.nativeElement.querySelectorAll(
      '.kui-media-viewer__toolbar-actions button',
    )[1];

    // The pan-limit clamp is under test here, not the leave-the-viewer bounds check -- stay
    // inside jsdom's default window size (1024x768) so the bounds check never engages; the delta
    // is still far past the 60px clamp below either way.
    zoomInBtn.click();
    fixture.detectChanges();

    frame.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientX: 0, clientY: 0 }));
    frame.dispatchEvent(
      new PointerEvent('pointermove', { pointerId: 1, clientX: 500, clientY: 0 }),
    );
    fixture.detectChanges();

    // zoom is 1.5 here (default zoomStep), so the clamp is 120 * (1.5 - 1) = 60px.
    expect(img.style.transform).toBe('translate(60px, 0px) scale(1.5)');

    frame.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1 }));
    fixture.detectChanges();
    expect(img.style.transition).toBe('');
  });

  it('stops panning once the pointer leaves the viewer bounds', () => {
    const fixture = create();
    const frame: HTMLElement = fixture.nativeElement.querySelector('.kui-media-viewer__frame');
    const img: HTMLImageElement = fixture.nativeElement.querySelector('.kui-media-viewer__image');
    const zoomInBtn: HTMLButtonElement = fixture.nativeElement.querySelectorAll(
      '.kui-media-viewer__toolbar-actions button',
    )[1];

    // The bounds check reads `frame.ownerDocument.defaultView.innerWidth/innerHeight` -- mock
    // those small. `defaultView` is the same jsdom `window` this test file's global `window`
    // resolves to, so mocking the latter is enough (no need to pass `view` on the events at all).
    const innerWidthSpy = vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(100);
    const innerHeightSpy = vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(100);

    zoomInBtn.click();
    fixture.detectChanges();

    frame.dispatchEvent(
      new PointerEvent('pointerdown', { pointerId: 1, clientX: 10, clientY: 10 }),
    );
    frame.dispatchEvent(
      new PointerEvent('pointermove', { pointerId: 1, clientX: 40, clientY: 10 }),
    );
    fixture.detectChanges();
    const panAfterFirstMove = img.style.transform;

    // This move happens outside the (mocked) 100x100 viewport -- panning must stop, not jump to
    // the out-of-bounds delta.
    frame.dispatchEvent(
      new PointerEvent('pointermove', { pointerId: 1, clientX: 500, clientY: 500 }),
    );
    fixture.detectChanges();

    expect(img.style.transform).toBe(panAfterFirstMove);
    innerWidthSpy.mockRestore();
    innerHeightSpy.mockRestore();
  });

  it('pinch-zooms with two pointers', () => {
    const fixture = create();
    const frame: HTMLElement = fixture.nativeElement.querySelector('.kui-media-viewer__frame');

    frame.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 1, clientX: 0, clientY: 0 }));
    frame.dispatchEvent(
      new PointerEvent('pointerdown', { pointerId: 2, clientX: 100, clientY: 0 }),
    );
    // Fingers spread from 100px apart to 200px apart -- distance doubles, zoom should double (2x).
    frame.dispatchEvent(
      new PointerEvent('pointermove', { pointerId: 2, clientX: 200, clientY: 0 }),
    );
    fixture.detectChanges();

    const zoomOutBtn: HTMLButtonElement = fixture.nativeElement.querySelectorAll(
      '.kui-media-viewer__toolbar-actions button',
    )[0];
    expect(zoomOutBtn.disabled).toBe(false);

    const img: HTMLImageElement = fixture.nativeElement.querySelector('.kui-media-viewer__image');
    expect(img.style.transform).toContain('scale(2)');
  });

  it('keeps the focus inside when the pressed button reaches its limit', () => {
    const fixture = create({ index: 1, maxZoom: 1.5, zoomStep: 0.5 });
    const host: HTMLElement = fixture.nativeElement;
    document.body.append(host);
    const [zoomOut, zoomIn] = host.querySelectorAll<HTMLButtonElement>(
      '.kui-media-viewer__toolbar-actions button',
    );
    const previous = host.querySelector<HTMLButtonElement>('.kui-media-viewer__nav--prev');
    const next = host.querySelector<HTMLButtonElement>('.kui-media-viewer__nav--next');

    zoomIn.focus();
    zoomIn.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(zoomOut);

    next?.focus();
    next?.click();
    fixture.detectChanges();
    expect(document.activeElement).toBe(previous);
    host.remove();
  });

  describe('actions', () => {
    function createWithActions(data: Partial<KuiMediaViewerData> = {}) {
      const dialogContext = {
        data: { items: ITEMS, ...data } as KuiMediaViewerData,
        closable: false,
        appearance: 'default',
        close: vi.fn(),
      };
      TestBed.configureTestingModule({
        providers: [{ provide: KUI_DIALOG_CONTEXT, useValue: dialogContext }],
      });
      const owner = createActionsHost();
      dialogContext.data = { ...dialogContext.data, actions: owner.actions() };
      const fixture = TestBed.createComponent(KuiMediaViewerDialog);
      fixture.detectChanges();
      return { owner, fixture, element: fixture.nativeElement as HTMLElement };
    }

    it('draws them before the zoom buttons with the photo on screen', () => {
      const { owner, fixture, element } = createWithActions({ index: 1 });
      const own = element.querySelector<HTMLButtonElement>('.own');

      expect(element.querySelector('.kui-media-viewer__toolbar-actions button')).toBe(own);
      expect(own?.textContent?.trim()).toBe('1: Photo B');

      element.querySelector<HTMLButtonElement>('.kui-media-viewer__nav--next')?.click();
      fixture.detectChanges();
      expect(element.querySelector('.own')).toBe(own);
      expect(own?.textContent?.trim()).toBe('2: Photo C');

      own?.click();
      expect(owner.clicked()).toBe('c');
    });

    it('draws nothing for an empty gallery', () => {
      expect(createWithActions({ items: [] }).element.querySelector('.own')).toBeNull();
    });

    it('leaves the initial focus of the dialog on Zoom in', () => {
      const { element } = createWithActions();

      expect(element.querySelector('[cdkFocusInitial]')?.getAttribute('aria-label')).toBe(
        'Zoom in',
      );
    });

    it('still moves the focus to the other zoom button at a limit', () => {
      const { fixture, element } = createWithActions({ maxZoom: 1.5 });
      document.body.append(element);
      const [zoomOut, zoomIn] =
        element.querySelectorAll<HTMLButtonElement>('.kui-media-viewer__zoom');

      zoomIn.focus();
      zoomIn.click();
      fixture.detectChanges();

      expect(document.activeElement).toBe(zoomOut);
      element.remove();
    });
  });

  describe('swipe', () => {
    interface Point {
      readonly x: number;
      readonly y?: number;
    }

    function setup(data: Partial<KuiMediaViewerData> = {}) {
      const fixture = create({ index: 1, ...data });
      const frame: HTMLElement = fixture.nativeElement.querySelector('.kui-media-viewer__frame');
      const send = (type: string, { x, y = 0 }: Point, init: PointerEventInit = {}): void => {
        frame.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 1,
            pointerType: 'touch',
            clientX: x,
            clientY: y,
            ...init,
          }),
        );
        fixture.detectChanges();
      };
      const counter = (): string | undefined =>
        fixture.nativeElement.querySelector('.kui-media-viewer__counter')?.textContent?.trim();
      const swipe = (from: Point, to: Point, init?: PointerEventInit): void => {
        send('pointerdown', from, init);
        send('pointermove', to, init);
        send('pointerup', to, init);
      };
      return { fixture, send, swipe, counter };
    }

    it('goes to the next photo to the left and to the previous one to the right', () => {
      const { swipe, counter } = setup();

      swipe({ x: 300 }, { x: 200, y: 20 });
      expect(counter()).toBe('3 / 3');

      swipe({ x: 100 }, { x: 200 });
      swipe({ x: 100 }, { x: 200 });
      expect(counter()).toBe('1 / 3');
    });

    it('changes the photo on release, not during the move', () => {
      const { send, counter } = setup();

      send('pointerdown', { x: 300 });
      send('pointermove', { x: 100 });
      expect(counter()).toBe('2 / 3');

      send('pointerup', { x: 100 });
      expect(counter()).toBe('3 / 3');
    });

    it('ignores a short, a vertical and a cancelled move', () => {
      const { send, swipe, counter } = setup();

      swipe({ x: 300 }, { x: 260 });
      swipe({ x: 300 }, { x: 220, y: 80 });
      send('pointerdown', { x: 300 });
      send('pointercancel', { x: 100 });

      expect(counter()).toBe('2 / 3');
    });

    it('ignores a mouse drag', () => {
      const { swipe, counter } = setup();

      swipe({ x: 300 }, { x: 100 }, { pointerType: 'mouse' });

      expect(counter()).toBe('2 / 3');
    });

    it('is cancelled by a second finger, also after that finger lifts', () => {
      const { send, counter } = setup();

      send('pointerdown', { x: 300 });
      send('pointerdown', { x: 310 }, { pointerId: 2 });
      send('pointerup', { x: 310 }, { pointerId: 2 });
      send('pointermove', { x: 100 });
      send('pointerup', { x: 100 });

      expect(counter()).toBe('2 / 3');
    });

    it('pans instead while the photo is zoomed in', () => {
      const { fixture, swipe, counter } = setup();
      fixture.nativeElement.querySelectorAll('.kui-media-viewer__zoom')[1].click();
      fixture.detectChanges();

      swipe({ x: 300 }, { x: 100 });

      expect(counter()).toBe('2 / 3');
      expect(
        fixture.nativeElement.querySelector('.kui-media-viewer__image').style.transform,
      ).toContain('translate(-60px');
    });
  });

  describe('double click and double tap', () => {
    function setup(data: Partial<KuiMediaViewerData> = {}) {
      const fixture = create(data);
      const frame: HTMLElement = fixture.nativeElement.querySelector('.kui-media-viewer__frame');
      const send = (type: string, x: number, time: number, init: PointerEventInit = {}): void => {
        const event = new PointerEvent(type, {
          pointerId: 1,
          pointerType: 'touch',
          clientX: x,
          clientY: 0,
          ...init,
        });
        Object.defineProperty(event, 'timeStamp', { value: time });
        frame.dispatchEvent(event);
      };
      const tap = (x: number, time: number): void => {
        send('pointerdown', x, time);
        send('pointerup', x, time + 50);
      };
      const doubleClick = (): void => {
        frame.dispatchEvent(new MouseEvent('dblclick'));
      };
      const transform = (): string => {
        fixture.detectChanges();
        return fixture.nativeElement.querySelector('.kui-media-viewer__image').style.transform;
      };
      return { send, tap, doubleClick, transform };
    }

    it('zooms to 2 on a double click and back to 1 without a pan', () => {
      const { send, doubleClick, transform } = setup();

      doubleClick();
      expect(transform()).toContain('scale(2)');

      send('pointerdown', 0, 0, { pointerType: 'mouse' });
      send('pointermove', 40, 10, { pointerType: 'mouse' });
      send('pointerup', 40, 20, { pointerType: 'mouse' });
      expect(transform()).toContain('translate(40px');

      doubleClick();
      expect(transform()).toBe('translate(0px, 0px) scale(1)');
    });

    it('does not zoom past maxZoom', () => {
      const { doubleClick, transform } = setup({ maxZoom: 1.5 });

      doubleClick();

      expect(transform()).toContain('scale(1.5)');
    });

    it('toggles once on a double tap, also when the browser sends dblclick after it', () => {
      const { tap, doubleClick, transform } = setup();

      tap(100, 0);
      expect(transform()).toContain('scale(1)');
      tap(105, 200);
      doubleClick();
      expect(transform()).toContain('scale(2)');

      tap(100, 1000);
      tap(100, 1200);
      expect(transform()).toContain('scale(1)');
    });

    it('ignores two slow taps, two distant taps and a tap after a second finger', () => {
      const { send, tap, transform } = setup();

      tap(100, 0);
      tap(100, 500);
      tap(200, 700);
      send('pointerdown', 200, 800);
      send('pointerdown', 210, 810, { pointerId: 2 });
      send('pointerup', 210, 820, { pointerId: 2 });
      send('pointerup', 200, 830);
      tap(200, 900);

      expect(transform()).toContain('scale(1)');
    });

    it('does nothing in an empty gallery', () => {
      const fixture = create({ items: [] });

      fixture.nativeElement
        .querySelector('.kui-media-viewer__frame')
        .dispatchEvent(new MouseEvent('dblclick'));
      fixture.detectChanges();

      const zoomOut = fixture.nativeElement.querySelector('.kui-media-viewer__zoom');
      expect(zoomOut.disabled).toBe(true);
    });
  });
});
