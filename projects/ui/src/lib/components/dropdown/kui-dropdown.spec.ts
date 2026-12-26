import { OverlayContainer } from '@angular/cdk/overlay';
import { Component, signal, viewChild } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { afterEach, vi } from 'vitest';

import { provideKuiDefaults } from '../../providers/provide-kui-defaults';
import { KuiCalendar } from '../calendar/kui-calendar';
import type { KuiDateRange } from '../calendar/kui-calendar.types';
import { KuiCalendarRange } from '../calendar-range/kui-calendar-range';
import { KuiDropdown } from './kui-dropdown';
import { KuiDropdownFor } from './kui-dropdown-for';
import type { KuiDropdownAlign } from './kui-dropdown-options.interface';
import { KuiOption } from './kui-option';

@Component({
  imports: [KuiDropdown, KuiDropdownFor, KuiOption],
  template: `
    <button id="trigger" type="button" [kuiDropdownFor]="dropdown">Open</button>
    <kui-dropdown #dropdown [(open)]="open">
      <div kuiOption value="first">First</div>
      <div kuiOption value="second">Second</div>
    </kui-dropdown>
  `,
})
class ControlledDropdownHost {
  readonly open = signal(false);
  readonly dropdown = viewChild.required(KuiDropdown);
}

@Component({
  imports: [KuiDropdown, KuiDropdownFor, KuiCalendar],
  template: `
    <button id="trigger" type="button" [kuiDropdownFor]="dropdown">Open</button>
    <kui-dropdown #dropdown [(open)]="open">
      <kui-calendar flat [(value)]="value" />
    </kui-dropdown>
  `,
})
class CalendarDropdownHost {
  readonly open = signal(false);
  readonly value = signal<Date | null>(null);
  readonly dropdown = viewChild.required(KuiDropdown);
}

@Component({
  imports: [KuiDropdown, KuiDropdownFor, KuiCalendarRange],
  template: `
    <button id="trigger" type="button" [kuiDropdownFor]="dropdown">Open</button>
    <kui-dropdown #dropdown [(open)]="open">
      <kui-calendar-range flat [(value)]="value" />
    </kui-dropdown>
  `,
})
class RangeCalendarDropdownHost {
  readonly open = signal(false);
  readonly value = signal<KuiDateRange | null>(null);
  readonly dropdown = viewChild.required(KuiDropdown);
}

describe('KuiDropdown', () => {
  it('closes on Tab and lets the browser continue from the trigger', () => {
    const fixture = TestBed.createComponent(ControlledDropdownHost);
    fixture.detectChanges();
    const trigger = fixture.nativeElement.querySelector('#trigger') as HTMLButtonElement;
    document.body.append(fixture.nativeElement);
    fixture.componentInstance.open.set(true);
    fixture.detectChanges();
    const option = document.querySelector('[role="option"], .kui-listbox-option') as HTMLElement;
    option.focus();

    const event = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    option.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(document.activeElement).toBe(trigger);
    expect(fixture.componentInstance.open()).toBe(false);
    fixture.nativeElement.remove();
  });

  afterEach(() => {
    TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
  });

  it('opens from an externally controlled model value', async () => {
    const fixture = createFixture();
    const host = fixture.componentInstance;

    host.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(host.dropdown().isOpen()).toBe(true);
    expect(document.querySelector('.kui-dropdown')).not.toBeNull();
  });

  it('synchronizes the model when the imperative API opens the panel', () => {
    const fixture = createFixture();
    const host = fixture.componentInstance;

    host.dropdown().open();
    fixture.detectChanges();

    expect(host.open()).toBe(true);
    expect(host.dropdown().isOpen()).toBe(true);
  });

  it('synchronizes the model when the imperative API starts closing the panel', () => {
    const fixture = createFixture();
    const host = fixture.componentInstance;

    host.dropdown().open();
    fixture.detectChanges();
    host.dropdown().close();
    fixture.detectChanges();

    expect(host.open()).toBe(false);
    expect(document.querySelector('.kui-dropdown--closing')).not.toBeNull();
  });

  it('starts the close animation when the controlled model becomes false', async () => {
    const fixture = createFixture();
    const host = fixture.componentInstance;

    host.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    host.open.set(false);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(document.querySelector('.kui-dropdown--closing')).not.toBeNull();
  });

  it('opens again when the controlled model becomes true during the exit animation', () => {
    const fixture = createFixture();
    const host = fixture.componentInstance;

    host.dropdown().open();
    fixture.detectChanges();
    host.dropdown().close();
    fixture.detectChanges();
    host.open.set(true);
    fixture.detectChanges();

    expect(document.querySelectorAll('.kui-dropdown')).toHaveLength(1);
    expect(document.querySelector('.kui-dropdown--closing')).toBeNull();
    expect(host.open()).toBe(true);
  });

  it('stays closed when it closes before the opening was rendered', () => {
    const fixture = createFixture();
    const host = fixture.componentInstance;

    host.dropdown().open();
    host.dropdown().close();
    fixture.detectChanges();

    expect(host.open()).toBe(false);
    expect(document.querySelector('.kui-dropdown--closing')).not.toBeNull();
  });

  it('closes after keyboard option selection in standalone mode', async () => {
    const fixture = createFixture();
    const host = fixture.componentInstance;

    host.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const option = document.querySelector<HTMLElement>('.kui-listbox-option');
    expect(option).not.toBeNull();

    option!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();

    expect(host.open()).toBe(false);
    expect(document.querySelector('.kui-dropdown--closing')).not.toBeNull();
  });

  it('returns focus to the anchor when Escape closes a panel that held focus', async () => {
    const fixture = createCalendarFixture();
    const host = fixture.componentInstance;

    host.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const day = document.querySelector<HTMLElement>('.kui-dropdown .kui-calendar-grid button');
    expect(day).not.toBeNull();
    day!.focus();
    expect(document.activeElement).toBe(day);

    day!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(host.open()).toBe(false);
    expect(document.activeElement).toBe(fixture.nativeElement.querySelector('#trigger'));
  });

  it('leaves focus alone when Escape closes a panel that never held it', async () => {
    const fixture = createCalendarFixture();
    const host = fixture.componentInstance;
    const other = document.createElement('button');
    document.body.append(other);

    host.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    other.focus();
    other.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(host.open()).toBe(false);
    expect(document.activeElement).toBe(other);
    other.remove();
  });

  it('closes after picking a day in a single-date calendar panel', async () => {
    const fixture = createCalendarFixture();
    const host = fixture.componentInstance;

    host.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const day = document.querySelector<HTMLButtonElement>(
      '.kui-calendar-day:not(.kui-calendar-day--muted)',
    );
    day!.click();
    fixture.detectChanges();

    expect(host.open()).toBe(false);
    expect(document.querySelector('.kui-dropdown--closing')).not.toBeNull();
  });

  it('stays open after picking the start day in a kui-calendar-range panel', async () => {
    TestBed.configureTestingModule({ imports: [RangeCalendarDropdownHost] });
    const fixture = TestBed.createComponent(RangeCalendarDropdownHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;

    host.open.set(true);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const day = document.querySelector<HTMLButtonElement>(
      '.kui-calendar-day:not(.kui-calendar-day--muted)',
    );
    day!.click();
    fixture.detectChanges();

    expect(host.open()).toBe(true);
    expect(document.querySelector('.kui-dropdown--closing')).toBeNull();
  });

  describe('panelAlign', () => {
    @Component({
      imports: [KuiDropdown, KuiDropdownFor, KuiOption],
      template: `
        <button id="trigger" type="button" [kuiDropdownFor]="dropdown">Open</button>
        <kui-dropdown #dropdown panelWidth="auto" [panelAlign]="align()">
          <div kuiOption value="first">First</div>
        </kui-dropdown>
      `,
    })
    class AlignHost {
      readonly align = signal<KuiDropdownAlign | undefined>(undefined);
      readonly dropdown = viewChild.required(KuiDropdown);
    }

    /** Opens a 200 by 100 panel at a 40 wide trigger in an 800 by 600 viewport. */
    function openAt(left: number, align?: KuiDropdownAlign, top = 100): string {
      const root = document.documentElement;
      vi.spyOn(root, 'clientWidth', 'get').mockReturnValue(800);
      vi.spyOn(root, 'clientHeight', 'get').mockReturnValue(600);
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
        this: HTMLElement,
      ) {
        if (this.id === 'trigger') return new DOMRect(left, top, 40, 30);
        if (this.classList.contains('cdk-overlay-pane')) return new DOMRect(0, 0, 200, 100);
        return new DOMRect(0, 0, 0, 0);
      });

      const fixture = TestBed.createComponent(AlignHost);
      fixture.componentInstance.align.set(align);
      fixture.detectChanges();
      fixture.componentInstance.dropdown().open();
      fixture.detectChanges();
      TestBed.tick();

      const box = document.querySelector<HTMLElement>(
        '.cdk-overlay-connected-position-bounding-box',
      )!;
      return `${box.style.alignItems} ${box.style.justifyContent}`;
    }

    // CDK writes the pair as `align-items` (inline axis) and `justify-content` (block axis).
    const START = 'flex-start flex-start';
    const END = 'flex-end flex-start';

    afterEach(() => vi.restoreAllMocks());

    it('lines up with the start edge by default and with the end edge on request', () => {
      expect(openAt(400)).toBe(START);
      TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
      expect(openAt(400, 'end')).toBe(END);
    });

    it('uses the opposite edge when the panel would leave the screen', () => {
      expect(openAt(740)).toBe(END);
      TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
      expect(openAt(20, 'end')).toBe(START);
    });

    it('turns upwards before it changes the edge', () => {
      expect(openAt(400, undefined, 560)).toBe('flex-start flex-end');
      expect(document.querySelector('.kui-dropdown')?.getAttribute('data-placement')).toBe('top');
    });

    it('falls back to the dropdown defaults, and the input wins', () => {
      TestBed.configureTestingModule({
        providers: [provideKuiDefaults({ dropdown: { panelAlign: 'end' } })],
      });
      expect(openAt(400)).toBe(END);
      TestBed.inject(OverlayContainer).getContainerElement().innerHTML = '';
      expect(openAt(400, 'start')).toBe(START);
    });
  });
});

function createFixture(): ComponentFixture<ControlledDropdownHost> {
  TestBed.configureTestingModule({ imports: [ControlledDropdownHost] });
  const fixture = TestBed.createComponent(ControlledDropdownHost);
  fixture.detectChanges();
  return fixture;
}

function createCalendarFixture(): ComponentFixture<CalendarDropdownHost> {
  TestBed.configureTestingModule({ imports: [CalendarDropdownHost] });
  const fixture = TestBed.createComponent(CalendarDropdownHost);
  fixture.detectChanges();
  return fixture;
}
