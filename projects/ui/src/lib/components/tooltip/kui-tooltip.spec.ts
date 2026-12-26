import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { afterEach, vi } from 'vitest';

import { kuiProvideTooltipOptions } from '../../tokens';
import { KuiTooltip } from './kui-tooltip';
import { KUI_TOOLTIP_CLOSE_DELAY } from './kui-tooltip-presenter';
import { KuiTooltipTriggerType } from './kui-tooltip-trigger.type';

@Component({
  imports: [KuiTooltip],
  template: '<button [kuiTooltip]="\'Save\'" placement="bottom">Save</button>',
})
class TooltipHost {}

@Component({
  imports: [KuiTooltip],
  template: '<button [kuiTooltip]="\'\'">No tooltip</button>',
})
class EmptyTooltipHost {}

@Component({
  imports: [KuiTooltip],
  template: '<button [kuiTooltip]="\'   \'">Whitespace tooltip</button>',
})
class WhitespaceTooltipHost {}

@Component({
  imports: [KuiTooltip],
  template: '<button [kuiTooltip]="\'Info\'" triggerType="auto">Info</button>',
})
class TouchTooltipHost {}

@Component({
  imports: [KuiTooltip],
  providers: [kuiProvideTooltipOptions({ triggerType: KuiTooltipTriggerType.Hover })],
  template: '<button [kuiTooltip]="\'Info\'">Info</button>',
})
class ProviderTooltipHost {}

@Component({
  imports: [KuiTooltip],
  template: `<button type="button" kuiTooltip="Later" showDelay="300">Trigger</button>`,
})
class DelayedTooltipHost {}

@Component({
  imports: [KuiTooltip],
  template: `
    <button type="button" [kuiTooltip]="shortcut" placement="right">Search</button>
    <ng-template #shortcut
      >Search <kbd>{{ key() }}</kbd></ng-template
    >
  `,
})
class TemplateTooltipHost {
  readonly key = signal('Ctrl K');
}

describe('KuiTooltip', () => {
  afterEach(() => vi.useRealTimers());

  it('shows after the pointer rested on the trigger for `showDelay`', () => {
    vi.useFakeTimers();
    const btn = createFixture(DelayedTooltipHost).nativeElement.querySelector('button')!;
    const described = (): boolean => btn.hasAttribute('aria-describedby');

    dispatchPointerEvent(btn, 'pointerenter');
    vi.advanceTimersByTime(299);
    expect(described()).toBe(false);
    dispatchPointerEvent(btn, 'pointerleave');
    vi.advanceTimersByTime(300);
    expect(described()).toBe(false);

    dispatchPointerEvent(btn, 'pointerenter');
    vi.advanceTimersByTime(300);
    expect(described()).toBe(true);
  });

  it('sets aria-describedby only while the tooltip element exists', () => {
    vi.useFakeTimers();
    const fixture = createFixture(TooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(btn.getAttribute('aria-describedby')).toBeNull();

    dispatchPointerEvent(btn, 'pointerenter');
    fixture.detectChanges();
    const describedById = btn.getAttribute('aria-describedby');

    expect(describedById).toMatch(/^kui-tooltip-\d+$/);
    expect(document.getElementById(describedById!)).not.toBeNull();

    dispatchPointerEvent(btn, 'pointerleave');
    vi.advanceTimersByTime(KUI_TOOLTIP_CLOSE_DELAY + 200);
    fixture.detectChanges();

    expect(btn.getAttribute('aria-describedby')).toBeNull();
  });

  it('renders tooltip in a CDK overlay pane on pointerenter and removes on pointerleave', () => {
    vi.useFakeTimers();
    const fixture = createFixture(TooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    dispatchPointerEvent(btn, 'pointerenter');
    fixture.detectChanges();
    const describedById = btn.getAttribute('aria-describedby')!;
    const tip = document.getElementById(describedById);
    expect(tip).not.toBeNull();
    expect(tip?.closest('.cdk-overlay-pane')).not.toBeNull();
    expect(tip?.getAttribute('role')).toBe('tooltip');
    expect(tip?.classList.contains('kui-tooltip')).toBe(true);
    expect(tip?.getAttribute('data-kui-placement')).toBe('bottom');

    dispatchPointerEvent(btn, 'pointerleave');
    vi.advanceTimersByTime(KUI_TOOLTIP_CLOSE_DELAY + 200);
    expect(document.getElementById(describedById)).toBeNull();
  });

  it('renders a template as the description of the trigger and keeps its bindings live', () => {
    vi.useFakeTimers();
    const fixture = createFixture(TemplateTooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    dispatchPointerEvent(btn, 'pointerenter');
    const tip = document.getElementById(btn.getAttribute('aria-describedby')!)!;

    expect(tip.getAttribute('role')).toBe('tooltip');
    expect(tip.getAttribute('data-kui-placement')).toBe('right');
    expect(tip.textContent).toBe('Search Ctrl K');
    expect(tip.querySelector('kbd')?.textContent).toBe('Ctrl K');

    fixture.componentInstance.key.set('/');
    TestBed.tick();
    expect(tip.querySelector('kbd')?.textContent).toBe('/');

    dispatchPointerEvent(btn, 'pointerleave');
    vi.advanceTimersByTime(KUI_TOOLTIP_CLOSE_DELAY + 200);
    expect(document.querySelector('.kui-tooltip')).toBeNull();
    expect(btn.hasAttribute('aria-describedby')).toBe(false);
  });

  it('removes a template tooltip together with the component that declares it', () => {
    vi.useFakeTimers();
    const fixture = createFixture(TemplateTooltipHost);
    dispatchPointerEvent(fixture.nativeElement.querySelector('button'), 'pointerenter');
    expect(document.querySelector('.kui-tooltip kbd')).not.toBeNull();

    fixture.destroy();
    TestBed.tick();
    vi.advanceTimersByTime(200);
    expect(document.querySelector('.kui-tooltip')).toBeNull();
  });

  it('does not append tooltip when text is empty', () => {
    const fixture = createFixture(EmptyTooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    dispatchPointerEvent(btn, 'pointerenter');
    expect(btn.getAttribute('aria-describedby')).toBeNull();
    expect(document.querySelector('.kui-tooltip')).toBeNull();
  });

  it('does not describe or append tooltip when text is whitespace only', () => {
    const fixture = createFixture(WhitespaceTooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    expect(btn.getAttribute('aria-describedby')).toBeNull();

    dispatchPointerEvent(btn, 'pointerenter');
    expect(document.querySelector('.kui-tooltip')).toBeNull();
  });

  it('does not create duplicate tooltips on repeated pointerenter', () => {
    vi.useFakeTimers();
    const fixture = createFixture(TooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    dispatchPointerEvent(btn, 'pointerenter');
    dispatchPointerEvent(btn, 'pointerenter');

    expect(document.querySelectorAll('.kui-tooltip').length).toBe(1);

    dispatchPointerEvent(btn, 'pointerleave');
    vi.advanceTimersByTime(KUI_TOOLTIP_CLOSE_DELAY + 200);
  });

  it('opens the same tooltip on a touch tap in auto mode and dismisses it outside', () => {
    vi.useFakeTimers();
    const fixture = createFixture(TouchTooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    dispatchPointerEvent(btn, 'pointerdown', 'touch');
    btn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    fixture.detectChanges();

    const tooltip = document.querySelector('.kui-tooltip');
    expect(tooltip?.getAttribute('role')).toBe('tooltip');
    expect(tooltip?.textContent).toBe('Info');

    document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    vi.advanceTimersByTime(200);
    expect(document.querySelector('.kui-tooltip')).toBeNull();
  });

  it('stays open while the pointer moves onto the tooltip, and closes after it leaves (WCAG 1.4.13 hoverable)', () => {
    vi.useFakeTimers();
    const fixture = createFixture(TooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    dispatchPointerEvent(btn, 'pointerenter');
    fixture.detectChanges();
    const surface = document.querySelector('.kui-tooltip') as HTMLElement;

    expect(surface.classList.contains('kui-tooltip--hoverable')).toBe(true);

    dispatchPointerEvent(btn, 'pointerleave');
    vi.advanceTimersByTime(KUI_TOOLTIP_CLOSE_DELAY - 50);
    dispatchPointerEvent(surface, 'pointerenter');
    vi.advanceTimersByTime(5000);

    expect(document.querySelector('.kui-tooltip')).not.toBeNull();

    dispatchPointerEvent(surface, 'pointerleave');
    vi.advanceTimersByTime(KUI_TOOLTIP_CLOSE_DELAY + 200);

    expect(document.querySelector('.kui-tooltip')).toBeNull();
  });

  it('is dismissed by Escape without moving focus, keeps the Escape to itself and stays closed until the pointer re-enters', () => {
    vi.useFakeTimers();
    const fixture = createFixture(TooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const bubbled = vi.fn();
    document.body.addEventListener('keydown', bubbled);

    dispatchPointerEvent(btn, 'pointerenter');
    fixture.detectChanges();
    expect(document.querySelector('.kui-tooltip')).not.toBeNull();

    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    vi.advanceTimersByTime(300);
    fixture.detectChanges();

    expect(document.querySelector('.kui-tooltip')).toBeNull();
    expect(btn.getAttribute('aria-describedby')).toBeNull();
    expect(bubbled).not.toHaveBeenCalled();

    dispatchPointerEvent(btn, 'pointerenter');
    expect(document.querySelector('.kui-tooltip')).toBeNull();

    dispatchPointerEvent(btn, 'pointerleave');
    vi.advanceTimersByTime(KUI_TOOLTIP_CLOSE_DELAY + 200);
    dispatchPointerEvent(btn, 'pointerenter');
    expect(document.querySelector('.kui-tooltip')).not.toBeNull();

    document.body.removeEventListener('keydown', bubbled);
    dispatchPointerEvent(btn, 'pointerleave');
    vi.advanceTimersByTime(KUI_TOOLTIP_CLOSE_DELAY + 200);
  });

  it('does not intercept other keys', () => {
    vi.useFakeTimers();
    const fixture = createFixture(TooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    const bubbled = vi.fn();
    document.body.addEventListener('keydown', bubbled);

    dispatchPointerEvent(btn, 'pointerenter');
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));

    expect(bubbled).toHaveBeenCalledTimes(1);
    expect(document.querySelector('.kui-tooltip')).not.toBeNull();

    document.body.removeEventListener('keydown', bubbled);
    dispatchPointerEvent(btn, 'pointerleave');
    vi.advanceTimersByTime(KUI_TOOLTIP_CLOSE_DELAY + 200);
  });

  it('uses a scoped provider when no local trigger override is set', () => {
    const fixture = createFixture(ProviderTooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    dispatchPointerEvent(btn, 'pointerdown', 'touch');
    btn.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(document.querySelector('.kui-tooltip')).toBeNull();
  });

  it('uses the local trigger override over the provider', () => {
    @Component({
      imports: [KuiTooltip],
      providers: [kuiProvideTooltipOptions({ triggerType: KuiTooltipTriggerType.None })],
      template: '<button [kuiTooltip]="\'Info\'" triggerType="click">Info</button>',
    })
    class LocalTooltipHost {}

    const fixture = createFixture(LocalTooltipHost);
    const btn = fixture.nativeElement.querySelector('button') as HTMLButtonElement;

    btn.dispatchEvent(new MouseEvent('click', { bubbles: true }));

    expect(document.querySelector('.kui-tooltip')).not.toBeNull();
    fixture.destroy();
  });
});

function createFixture<T>(component: new () => T): ComponentFixture<T> {
  TestBed.configureTestingModule({ imports: [component] });
  const fixture = TestBed.createComponent(component);
  fixture.detectChanges();
  return fixture;
}

function dispatchPointerEvent(element: Element, type: string, pointerType?: string): void {
  const event = new Event(type, { bubbles: true }) as PointerEvent;
  if (pointerType) {
    Object.defineProperty(event, 'pointerType', { value: pointerType });
  }
  element.dispatchEvent(event);
}
