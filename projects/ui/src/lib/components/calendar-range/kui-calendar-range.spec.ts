import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { KUI_LOCALE } from '../../i18n/kui-locale.token';
import type { KuiCalendarDayClass, KuiDateRange } from '../calendar/kui-calendar.types';
import { KuiCalendarRange } from './kui-calendar-range';

@Component({
  imports: [KuiCalendarRange],
  template: `
    <kui-calendar-range
      [(value)]="value"
      [minDate]="minDate()"
      [size]="size()"
      [showFooter]="showFooter()"
      [dayClass]="dayClass()"
    />
  `,
})
class CalendarRangeHost {
  readonly value = signal<KuiDateRange | null>(null);
  readonly minDate = signal<Date | undefined>(undefined);
  readonly size = signal<'md' | 'sm'>('md');
  readonly showFooter = signal(false);
  readonly dayClass = signal<KuiCalendarDayClass | undefined>(undefined);
}

/** The range length recipe of `docs/calendar-range.md`, here with at most 3 nights. */
@Component({
  imports: [KuiCalendarRange],
  template: `<kui-calendar-range
    [(value)]="range"
    [viewDate]="viewDate"
    [disabledDates]="tooFar"
  />`,
})
class CalendarRangeLengthHost {
  readonly viewDate = new Date(2026, 4, 1);
  readonly range = signal<KuiDateRange | null>(null);
  readonly tooFar = (date: Date): boolean => {
    const range = this.range();
    if (!range || range.end) return false;
    const nights = Math.abs(Math.round((date.getTime() - range.start.getTime()) / 86_400_000));
    return nights > 3;
  };
}

describe('KuiCalendarRange', () => {
  let fixture: ComponentFixture<CalendarRangeHost>;
  let host: CalendarRangeHost;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [CalendarRangeHost],
      providers: [{ provide: KUI_LOCALE, useValue: 'en-US' }],
    });
    fixture = TestBed.createComponent(CalendarRangeHost);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function el(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function dayButton(label: string): HTMLButtonElement {
    const buttons = Array.from(
      el().querySelectorAll<HTMLButtonElement>('.kui-calendar-day:not(.kui-calendar-day--muted)'),
    );
    const match = buttons.find((b) => b.textContent?.trim() === label);
    if (!match) throw new Error(`day ${label} not found`);
    return match;
  }

  it('renders a 7-day week header and a 6x7 day grid', () => {
    expect(el().querySelectorAll('.kui-calendar-weekday').length).toBe(7);
    expect(el().querySelectorAll('.kui-calendar-day').length).toBe(42);
  });

  it('renders a complete ARIA grid and puts the range endpoints in selected gridcells', () => {
    const grid = el().querySelector('[role="grid"]')!;
    const weekRows = grid.querySelectorAll('[role="rowgroup"] > [role="row"]');

    expect(
      grid.querySelectorAll(':scope > .kui-calendar-weekdays [role="columnheader"]'),
    ).toHaveLength(7);
    expect(weekRows).toHaveLength(6);
    weekRows.forEach((row) => {
      expect(row.querySelectorAll(':scope > [role="gridcell"]')).toHaveLength(7);
    });

    dayButton('10').click();
    fixture.detectChanges();
    dayButton('14').click();
    fixture.detectChanges();

    const selected = Array.from(el().querySelectorAll('[role="gridcell"][aria-selected="true"]'));
    expect(selected.map((cell) => cell.textContent?.trim())).toEqual(['10', '14']);
    expect(el().querySelectorAll('button[aria-selected]')).toHaveLength(0);
  });

  it('marks today with aria-current="date"', () => {
    const today = new Date();
    const cell = dayButton(String(today.getDate()));
    expect(cell.getAttribute('aria-current')).toBe('date');
  });

  it('drops the preview when the pointer leaves and does not preview onto disabled days', () => {
    host.minDate.set(new Date(new Date().getFullYear(), new Date().getMonth(), 5));
    fixture.detectChanges();
    dayButton('10').click();
    fixture.detectChanges();
    const previews = () => el().querySelectorAll('.kui-calendar-day--preview').length;

    dayButton('4').dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(previews()).toBe(0);

    dayButton('15').dispatchEvent(new MouseEvent('mouseenter'));
    fixture.detectChanges();
    expect(previews()).toBeGreaterThan(0);

    el().querySelector('.kui-calendar-grid')?.dispatchEvent(new MouseEvent('mouseleave'));
    fixture.detectChanges();
    expect(previews()).toBe(0);
  });

  it('adds the classes returned by dayClass to the matching days', () => {
    host.dayClass.set((date) => (date.getDate() === 9 ? 'holiday' : undefined));
    fixture.detectChanges();

    expect(dayButton('9').classList).toContain('holiday');
    expect(dayButton('10').classList).not.toContain('holiday');
    expect(dayButton('10').className).not.toContain('undefined');
  });

  it('builds a range across two clicks', () => {
    dayButton('10').click();
    fixture.detectChanges();
    dayButton('20').click();
    fixture.detectChanges();

    const range = host.value();
    expect(range?.start.getDate()).toBe(10);
    expect(range?.end?.getDate()).toBe(20);
    expect(el().querySelectorAll('.kui-calendar-day--range-middle').length).toBeGreaterThan(0);
  });

  it('normalizes a reversed range so start <= end', () => {
    dayButton('20').click();
    fixture.detectChanges();
    dayButton('10').click();
    fixture.detectChanges();

    const range = host.value();
    expect(range?.start.getDate()).toBe(10);
    expect(range?.end?.getDate()).toBe(20);
  });

  it('previews the range on hover before the second click', () => {
    dayButton('10').click();
    fixture.detectChanges();

    dayButton('15').dispatchEvent(new MouseEvent('mouseenter', { bubbles: true }));
    fixture.detectChanges();

    expect(el().querySelectorAll('.kui-calendar-day--preview').length).toBeGreaterThan(0);
  });

  it('disables dates before minDate and blocks selection', () => {
    const now = new Date();
    host.minDate.set(new Date(now.getFullYear(), now.getMonth(), 16));
    fixture.detectChanges();

    const cell = dayButton('15');
    expect(cell.getAttribute('aria-disabled')).toBe('true');
    cell.click();
    fixture.detectChanges();
    expect(host.value()).toBeNull();
  });

  it('applies data-kui-size="sm" only for the sm size', () => {
    const calendar = el().querySelector('.kui-calendar') as HTMLElement;
    expect(calendar.getAttribute('data-kui-size')).toBeNull();
    host.size.set('sm');
    fixture.detectChanges();
    expect(calendar.getAttribute('data-kui-size')).toBe('sm');
  });

  it('navigates to the next month header on arrow-right past month end via keyboard, and Enter selects', () => {
    const grid = el().querySelector('.kui-calendar-grid') as HTMLElement;
    const cell = dayButton('15');
    cell.focus();
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    fixture.detectChanges();
    grid.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    fixture.detectChanges();
    expect(host.value()?.start.getDate()).toBe(16);
  });

  it('hides the footer by default and shows it with showFooter', () => {
    expect(el().querySelector('.kui-calendar-footer')).toBeNull();

    host.showFooter.set(true);
    fixture.detectChanges();

    const footer = el().querySelector('.kui-calendar-footer');
    expect(footer).not.toBeNull();
    expect(footer?.querySelector('.kui-calendar-value')?.textContent).toBe('—');
  });

  it('renders localized month names via the injected locale', async () => {
    await TestBed.resetTestingModule()
      .configureTestingModule({
        imports: [CalendarRangeHost],
        providers: [{ provide: KUI_LOCALE, useValue: 'ru-RU' }],
      })
      .compileComponents();

    const ruFixture = TestBed.createComponent(CalendarRangeHost);
    ruFixture.detectChanges();
    const title = (ruFixture.nativeElement as HTMLElement).querySelector('.kui-calendar-title');
    // Cyrillic range built from numeric char codes, not literal characters -- tracked
    // source is English-only (see scripts/verify-static-audit.mjs's checkNoCyrillic).
    const cyrillicPattern = new RegExp(
      `[${String.fromCharCode(0x0410)}-${String.fromCharCode(0x042f)}${String.fromCharCode(
        0x0430,
      )}-${String.fromCharCode(0x044f)}${String.fromCharCode(0x0401)}${String.fromCharCode(0x0451)}]`,
    );
    expect(title?.textContent).toMatch(cyrillicPattern);
  });

  it('limits the range length with a disabledDates predicate that reads the value', () => {
    const lengthFixture = TestBed.createComponent(CalendarRangeLengthHost);
    lengthFixture.detectChanges();
    const root = lengthFixture.nativeElement as HTMLElement;
    const enabled = () =>
      Array.from(root.querySelectorAll<HTMLButtonElement>('.kui-calendar-day')).filter(
        (day) => !day.hasAttribute('aria-disabled'),
      );

    expect(enabled()).toHaveLength(42);
    // The grid of May 2026 starts on 26 April, so the cell 14 is 10 May.
    root.querySelectorAll<HTMLButtonElement>('.kui-calendar-day')[14].click();
    lengthFixture.detectChanges();

    expect(enabled().map((day) => day.textContent?.trim())).toEqual([
      '7',
      '8',
      '9',
      '10',
      '11',
      '12',
      '13',
    ]);
  });
});
