import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, signal, viewChild } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { afterEach, vi } from 'vitest';

import { KuiPopover } from './kui-popover';
import type { KuiPopoverAlign, KuiPopoverPlacement } from './kui-popover.types';
import { KuiPopoverFor } from './kui-popover-for';

// Host fixtures

@Component({
  imports: [KuiPopover, KuiPopoverFor],
  template: `
    <button [kuiPopoverFor]="pop" id="trigger">Open</button>
    <kui-popover #pop placement="bottom">
      <p>Content</p>
    </kui-popover>
  `,
})
class ClickHost {
  readonly pop = viewChild.required(KuiPopover);
}

@Component({
  imports: [KuiPopover, KuiPopoverFor],
  template: `
    <button [kuiPopoverFor]="pop" id="trigger">Hover me</button>
    <kui-popover #pop triggerType="hover" [hoverDelay]="50">
      <p>Hover content</p>
    </kui-popover>
  `,
})
class HoverHost {
  readonly pop = viewChild.required(KuiPopover);
}

@Component({
  imports: [KuiPopover, KuiPopoverFor],
  template: `
    <button [kuiPopoverFor]="pop" id="trigger">Open</button>
    <kui-popover #pop [arrow]="true">
      <p>Arrow content</p>
    </kui-popover>
  `,
})
class ArrowHost {
  readonly pop = viewChild.required(KuiPopover);
}

@Component({
  imports: [KuiPopover, KuiPopoverFor],
  template: `
    <button [kuiPopoverFor]="pop" id="trigger">Open</button>
    <kui-popover #pop ariaLabel="Account actions">
      <p>Content</p>
    </kui-popover>
  `,
})
class LabelHost {
  readonly pop = viewChild.required(KuiPopover);
}

@Component({
  imports: [KuiPopover, KuiPopoverFor],
  template: `
    <button [kuiPopoverFor]="pop" id="trigger">Open</button>
    <kui-popover #pop [trapFocus]="true">
      <button type="button" id="inside">Inside</button>
    </kui-popover>
  `,
})
class TrapFocusHost {
  readonly pop = viewChild.required(KuiPopover);
}

// Helpers

function createFixture<T>(component: new () => T): ComponentFixture<T> {
  TestBed.configureTestingModule({ imports: [component] });
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return fixture;
}

function getTrigger(fixture: ComponentFixture<unknown>): HTMLButtonElement {
  return fixture.nativeElement.querySelector('#trigger') as HTMLButtonElement;
}

function getPanel(): HTMLElement | null {
  return document.querySelector('.kui-popover');
}

function cleanOverlay(): void {
  TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
}

// Tests

@Component({
  imports: [KuiPopover, KuiPopoverFor],
  template: `
    <button type="button" [kuiPopoverFor]="pop">Open</button>
    <kui-popover #pop [arrow]="true" [placement]="placement()" [align]="align()"
      >Content</kui-popover
    >
  `,
})
class PlacedPopoverHost {
  readonly placement = signal<KuiPopoverPlacement>('bottom');
  readonly align = signal<KuiPopoverAlign>('center');
}

describe('KuiPopoverFor - aria attributes', () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanOverlay();
  });

  it('sets aria-haspopup=dialog on trigger', () => {
    const fixture = createFixture(ClickHost);
    expect(getTrigger(fixture).getAttribute('aria-haspopup')).toBe('dialog');
  });

  it('sets aria-expanded=false initially', () => {
    const fixture = createFixture(ClickHost);
    expect(getTrigger(fixture).getAttribute('aria-expanded')).toBe('false');
    expect(getTrigger(fixture).getAttribute('aria-controls')).toBeNull();
  });

  it('sets aria-expanded and aria-controls after trigger click', () => {
    const fixture = createFixture(ClickHost);
    const trigger = getTrigger(fixture);

    trigger.click();
    fixture.detectChanges();

    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(fixture.componentInstance.pop().panelId);
    expect(document.getElementById(trigger.getAttribute('aria-controls')!)).not.toBeNull();
  });
});

describe('KuiPopover - click trigger', () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanOverlay();
  });

  it('openFor() attaches panel with role=dialog and open=true', () => {
    const fixture = createFixture(ClickHost);
    const pop = fixture.componentInstance.pop();

    pop.openFor(getTrigger(fixture));
    fixture.detectChanges();

    expect(pop.open()).toBe(true);
    expect(getPanel()).not.toBeNull();
    expect(getPanel()?.getAttribute('role')).toBe('dialog');
  });

  it('sets a default accessible name on the dialog panel', () => {
    const fixture = createFixture(ClickHost);

    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(getPanel()?.getAttribute('aria-label')).toBe('Popover');
  });

  it('supports a custom accessible name for the dialog panel', () => {
    const fixture = createFixture(LabelHost);

    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(getPanel()?.getAttribute('aria-label')).toBe('Account actions');
  });

  it('click on trigger opens popover', () => {
    const fixture = createFixture(ClickHost);

    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(fixture.componentInstance.pop().open()).toBe(true);
    expect(getPanel()).not.toBeNull();
  });

  it('second click on trigger starts closing animation', () => {
    const fixture = createFixture(ClickHost);
    const pop = fixture.componentInstance.pop();

    getTrigger(fixture).click();
    fixture.detectChanges();

    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(true);
  });

  it('reopens when clicked again while the close animation is running', () => {
    const fixture = createFixture(ClickHost);
    const trigger = getTrigger(fixture);

    trigger.click();
    fixture.detectChanges();

    trigger.click();
    fixture.detectChanges();
    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(true);

    trigger.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.pop().open()).toBe(true);
    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(false);
  });

  it.each([
    ['returns focus to the trigger when it is still in the panel', false],
    ['leaves focus where the user moved it', true],
  ])('%s', (_, movesFocus) => {
    const fixture = createFixture(ClickHost);
    const trigger = getTrigger(fixture);
    const elsewhere = document.createElement('input');
    document.body.append(elsewhere, fixture.nativeElement);

    trigger.click();
    fixture.detectChanges();
    if (movesFocus) elsewhere.focus();
    fixture.componentInstance.pop().close();
    fixture.detectChanges();
    getPanel()?.dispatchEvent(new Event('animationend'));

    expect(document.activeElement).toBe(movesFocus ? elsewhere : trigger);
    elsewhere.remove();
    fixture.nativeElement.remove();
  });

  it('follows [(open)] from outside, also from the start', () => {
    @Component({
      imports: [KuiPopover, KuiPopoverFor],
      template: `
        <button [kuiPopoverFor]="pop" id="trigger">Open</button>
        <kui-popover #pop [(open)]="open"><p>Content</p></kui-popover>
      `,
    })
    class ControlledHost {
      readonly open = signal(true);
    }
    const fixture = createFixture(ControlledHost);
    const { open } = fixture.componentInstance;
    fixture.detectChanges();
    expect(getPanel()).not.toBeNull();
    expect(getTrigger(fixture).getAttribute('aria-expanded')).toBe('true');

    open.set(false);
    fixture.detectChanges();
    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(true);

    open.set(true);
    fixture.detectChanges();
    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(false);

    open.set(false);
    fixture.detectChanges();
    getPanel()?.dispatchEvent(new Event('animationend'));
    expect(getPanel()).toBeNull();
    expect(open()).toBe(false);
  });

  it('stays closed when it closes before the opening was rendered', () => {
    const fixture = createFixture(ClickHost);
    const { pop } = fixture.componentInstance;
    pop().openFor(getTrigger(fixture));
    pop().close();
    fixture.detectChanges();

    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(true);
  });

  it('sets data-side from placement input', () => {
    const fixture = createFixture(ClickHost);

    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(getPanel()?.getAttribute('data-side')).toBe('bottom');
  });

  it('sets data-align from align input', () => {
    const fixture = createFixture(ClickHost);

    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(getPanel()?.getAttribute('data-align')).toBe('center');
  });

  it('does not close when interacting with a nested Kikita overlay surface', () => {
    const fixture = createFixture(ClickHost);
    const overlayContainer = TestBed.inject(OverlayContainer).getContainerElement();
    const nestedPane = document.createElement('div');
    const nestedSurface = document.createElement('div');

    nestedPane.className = 'cdk-overlay-pane';
    nestedSurface.className = 'kui-color-input-popover';
    nestedPane.appendChild(nestedSurface);
    overlayContainer.appendChild(nestedPane);

    getTrigger(fixture).click();
    fixture.detectChanges();

    nestedSurface.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    fixture.detectChanges();

    expect(fixture.componentInstance.pop().open()).toBe(true);
    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(false);
  });

  it('closes when interacting with the empty overlay pane outside the panel', () => {
    const fixture = createFixture(ClickHost);

    getTrigger(fixture).click();
    fixture.detectChanges();

    document
      .querySelector('.cdk-overlay-pane')
      ?.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
    fixture.detectChanges();

    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(true);
  });

  it('uses CDK focus trap auto-capture when trapFocus is enabled', async () => {
    const fixture = createFixture(TrapFocusHost);

    getTrigger(fixture).click();
    fixture.detectChanges();
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(document.activeElement).toBe(document.querySelector('#inside'));
  });
});

describe('KuiPopover - hover trigger', () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanOverlay();
  });

  it('mouseenter on trigger opens popover', () => {
    const fixture = createFixture(HoverHost);

    getTrigger(fixture).dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    expect(fixture.componentInstance.pop().open()).toBe(true);
    expect(getPanel()).not.toBeNull();
  });

  it('mouseleave on trigger schedules close after hoverDelay', () => {
    vi.useFakeTimers();
    const fixture = createFixture(HoverHost);
    const pop = fixture.componentInstance.pop();

    getTrigger(fixture).dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    getTrigger(fixture).dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(49);
    fixture.detectChanges();
    expect(getPanel()?.classList.contains('kui-popover--out')).toBeFalsy();

    vi.advanceTimersByTime(10);
    fixture.detectChanges();
    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(true);
  });

  it('reopens on mouseenter while the close animation is running', () => {
    vi.useFakeTimers();
    const fixture = createFixture(HoverHost);
    const trigger = getTrigger(fixture);

    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    trigger.dispatchEvent(new MouseEvent('mouseleave'));
    vi.advanceTimersByTime(60);
    fixture.detectChanges();
    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(true);

    trigger.dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    expect(fixture.componentInstance.pop().open()).toBe(true);
    expect(getPanel()?.classList.contains('kui-popover--out')).toBe(false);
  });

  it('cancelClose() aborts a scheduled close', () => {
    vi.useFakeTimers();
    const fixture = createFixture(HoverHost);
    const pop = fixture.componentInstance.pop();

    getTrigger(fixture).dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();

    getTrigger(fixture).dispatchEvent(new MouseEvent('mouseleave'));
    pop.cancelClose();
    vi.advanceTimersByTime(500);
    fixture.detectChanges();

    expect(pop.open()).toBe(true);
    expect(getPanel()?.classList.contains('kui-popover--out')).toBeFalsy();
  });
});

describe('KuiPopover - arrow', () => {
  afterEach(() => {
    vi.useRealTimers();
    cleanOverlay();
  });

  it('renders arrow element when arrow=true', () => {
    const fixture = createFixture(ArrowHost);

    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(document.querySelector('.kui-popover-arrow')).not.toBeNull();
  });

  it('does not render arrow element when arrow=false (default)', () => {
    const fixture = createFixture(ClickHost);

    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(document.querySelector('.kui-popover-arrow')).toBeNull();
  });
});

describe('KuiPopover - height', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    cleanOverlay();
  });

  /** jsdom has no layout: places a 20px trigger, gives the panel its height and the content its heights. */
  function layout(
    triggerTop: number,
    panelHeight: number,
    scrollHeight: number,
    clientHeight: number,
  ): void {
    const getRect = Element.prototype.getBoundingClientRect;
    vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(600);
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(800);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: Element,
    ) {
      if (this.id === 'trigger') return new DOMRect(0, triggerTop, 100, 20);
      if (!this.classList.contains('kui-popover')) return getRect.call(this);
      const limit = parseFloat((this as HTMLElement).style.maxHeight);
      return new DOMRect(0, 0, 200, Math.min(panelHeight, limit || Infinity));
    });
    vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(scrollHeight);
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(clientHeight);
  }

  function getContent(): HTMLElement {
    return document.querySelector<HTMLElement>('.kui-popover-scroll')!;
  }

  it('leaves a panel that fits alone', () => {
    layout(72, 200, 200, 200);
    const fixture = createFixture(ClickHost);
    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(getPanel()?.style.maxHeight).toBe('');
    expect(getContent().hasAttribute('tabindex')).toBe(false);
  });

  it('limits a panel that is too high to the free space and makes its content scrollable', () => {
    layout(72, 800, 800, 492);
    const fixture = createFixture(ClickHost);
    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(getPanel()?.style.maxHeight).toBe('min(var(--kui-popover-max-height, 492px), 492px)');
    expect(getContent().getAttribute('tabindex')).toBe('0');
  });

  it('makes the content scrollable when only the token limits the panel', () => {
    layout(72, 200, 800, 200);
    const fixture = createFixture(ClickHost);
    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(getPanel()?.style.maxHeight).toBe('');
    expect(getContent().getAttribute('tabindex')).toBe('0');
  });

  it('measures again when the page scrolls', () => {
    layout(72, 800, 800, 492);
    const fixture = createFixture(ClickHost);
    getTrigger(fixture).click();
    fixture.detectChanges();

    vi.restoreAllMocks();
    layout(0, 200, 200, 200);
    document.dispatchEvent(new Event('scroll'));
    fixture.detectChanges();

    expect(getPanel()?.style.maxHeight).toBe('');
    expect(getContent().hasAttribute('tabindex')).toBe(false);
  });

  it('shrinks a panel centered beside its trigger at both ends', () => {
    @Component({
      imports: [KuiPopover, KuiPopoverFor],
      template: `
        <button [kuiPopoverFor]="pop" id="trigger">Open</button>
        <kui-popover #pop placement="right"><p>Content</p></kui-popover>
      `,
    })
    class SideHost {}
    layout(190, 800, 800, 384);
    const fixture = createFixture(SideHost);
    getTrigger(fixture).click();
    fixture.detectChanges();

    expect(getPanel()?.style.maxHeight).toBe('min(var(--kui-popover-max-height, 384px), 384px)');
  });

  it('focuses the first control and not the scrollable content with trapFocus', async () => {
    layout(72, 800, 800, 492);
    const fixture = createFixture(TrapFocusHost);
    getTrigger(fixture).click();
    fixture.detectChanges();
    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(getContent().getAttribute('tabindex')).toBe('0');
    expect(document.activeElement).toBe(document.querySelector('#inside'));
  });
});

describe('KuiPopover on a narrow screen', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
  });

  it.each([
    ['bottom', 'center', 'bottom', 'center', 100, 120],
    ['bottom', 'center', 'bottom', 'start', 40, 50],
    ['bottom', 'center', 'bottom', 'end', 260, 50],
    ['top', 'end', 'top', 'start', 40, 50],
    ['left', 'center', 'right', 'center', 40, 50],
    ['left', 'center', 'bottom', 'center', 100, 120],
    ['right', 'end', 'bottom', 'end', 100, 120],
  ] as const)('asks for %s %s and gets %s %s', (placement, align, side, used, left, width) => {
    const fixture = TestBed.createComponent(PlacedPopoverHost);
    fixture.componentInstance.placement.set(placement);
    fixture.componentInstance.align.set(align);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    mockNarrowScreen(trigger, left, width);

    trigger.click();
    TestBed.tick();

    const panel = document.querySelector<HTMLElement>('.kui-popover');
    expect(panel?.dataset['side']).toBe(side);
    expect(panel?.dataset['align']).toBe(used);
  });
});

/** Lays out a trigger and a 160px wide panel on a screen of 320 by 600 pixels. */
function mockNarrowScreen(trigger: HTMLElement, left: number, width: number): void {
  vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(320);
  vi.spyOn(document.documentElement, 'clientHeight', 'get').mockReturnValue(600);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    return this === trigger ? new DOMRect(left, 100, width, 20) : new DOMRect(0, 0, 160, 40);
  });
}
