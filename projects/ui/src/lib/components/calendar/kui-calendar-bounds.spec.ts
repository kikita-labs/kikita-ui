import type { Type } from '@angular/core';
import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { KUI_LOCALE } from '../../i18n/kui-locale.token';
import { KuiCalendarRange } from '../calendar-range/kui-calendar-range';
import { KuiCalendar } from './kui-calendar';

interface BoundsHost {
  readonly viewDate: { (): Date; set(value: Date): void };
  readonly minDate: { set(value: Date | undefined): void };
  readonly maxDate: { set(value: Date | undefined): void };
  readonly disabledCalls: Date[];
}

@Component({
  imports: [KuiCalendar],
  template: `
    <kui-calendar
      [(viewDate)]="viewDate"
      [minDate]="minDate()"
      [maxDate]="maxDate()"
      [disabledDates]="disabledDates"
    />
  `,
})
class SingleBoundsHost implements BoundsHost {
  readonly viewDate = signal(new Date(2026, 4, 1));
  readonly minDate = signal<Date | undefined>(new Date(2025, 10, 30, 18));
  readonly maxDate = signal<Date | undefined>(new Date(2026, 7, 1));
  readonly disabledCalls: Date[] = [];
  readonly disabledDates = (date: Date): boolean => {
    this.disabledCalls.push(date);
    return false;
  };
}

@Component({
  imports: [KuiCalendarRange],
  template: `
    <kui-calendar-range
      [(viewDate)]="viewDate"
      [minDate]="minDate()"
      [maxDate]="maxDate()"
      [disabledDates]="disabledDates"
    />
  `,
})
class RangeBoundsHost implements BoundsHost {
  readonly viewDate = signal(new Date(2026, 4, 1));
  readonly minDate = signal<Date | undefined>(new Date(2025, 10, 30, 18));
  readonly maxDate = signal<Date | undefined>(new Date(2026, 7, 1));
  readonly disabledCalls: Date[] = [];
  readonly disabledDates = (date: Date): boolean => {
    this.disabledCalls.push(date);
    return false;
  };
}

const hosts: readonly (readonly [string, Type<BoundsHost>])[] = [
  ['kui-calendar', SingleBoundsHost],
  ['kui-calendar-range', RangeBoundsHost],
];

describe.each(hosts)('Month and year limits of %s', (_name, hostType) => {
  let fixture: ComponentFixture<BoundsHost>;
  let root: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: KUI_LOCALE, useValue: 'en-US' }],
    });
    fixture = TestBed.createComponent(hostType);
    root = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  function cells(): HTMLButtonElement[] {
    return Array.from(root.querySelectorAll<HTMLButtonElement>('.kui-calendar-picker-cell'));
  }

  function cell(label: string): HTMLButtonElement {
    const match = cells().find((button) => button.textContent?.trim() === label);
    if (!match) throw new Error(`cell ${label} not found`);
    return match;
  }

  function disabledLabels(): (string | undefined)[] {
    return cells()
      .filter((button) => button.getAttribute('aria-disabled') === 'true')
      .map((button) => button.textContent?.trim());
  }

  function drillUp(): void {
    root.querySelector<HTMLButtonElement>('button.kui-calendar-title')!.click();
    fixture.detectChanges();
  }

  it('disables only the months without a single day inside the limits', () => {
    drillUp();
    expect(disabledLabels()).toEqual(['Sep', 'Oct', 'Nov', 'Dec']);

    fixture.componentInstance.viewDate.set(new Date(2025, 4, 1));
    fixture.detectChanges();
    // 30 November is the last day of its month and minDate carries a time: November stays open.
    expect(disabledLabels()).toEqual([
      'Jan',
      'Feb',
      'Mar',
      'Apr',
      'May',
      'Jun',
      'Jul',
      'Aug',
      'Sep',
      'Oct',
    ]);
  });

  it('disables only the years without a single day inside the limits', () => {
    drillUp();
    drillUp();

    expect(disabledLabels()).toEqual([
      '2020',
      '2021',
      '2022',
      '2023',
      '2024',
      '2027',
      '2028',
      '2029',
      '2030',
      '2031',
    ]);
  });

  it('does not open a disabled month or year, but opens an allowed one', () => {
    drillUp();
    cell('Sep').click();
    fixture.detectChanges();
    expect(root.querySelector('.kui-calendar-picker-grid')).not.toBeNull();
    expect(fixture.componentInstance.viewDate().getMonth()).toBe(4);

    drillUp();
    cell('2027').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.viewDate().getFullYear()).toBe(2026);

    cell('2025').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.viewDate().getFullYear()).toBe(2025);

    cell('Nov').click();
    fixture.detectChanges();
    expect(fixture.componentInstance.viewDate().getMonth()).toBe(10);
    expect(root.querySelector('.kui-calendar-grid')).not.toBeNull();
  });

  it('keeps a disabled month focusable with the arrow keys', () => {
    drillUp();
    cell('Aug').focus();
    cell('Aug').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));

    expect(document.activeElement).toBe(cell('Sep'));
    expect(cell('Sep').disabled).toBe(false);
  });

  it('does not ask the disabledDates predicate about whole months', () => {
    drillUp();
    fixture.componentInstance.disabledCalls.length = 0;
    fixture.componentInstance.viewDate.set(new Date(2025, 4, 1));
    fixture.detectChanges();

    expect(fixture.componentInstance.disabledCalls).toHaveLength(0);
  });

  it('disables nothing without limits', () => {
    fixture.componentInstance.minDate.set(undefined);
    fixture.componentInstance.maxDate.set(undefined);
    fixture.detectChanges();
    drillUp();

    expect(disabledLabels()).toEqual([]);
    expect(root.querySelector('.kui-calendar-picker-cell--disabled')).toBeNull();
  });
});
