import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { KUI_LOCALE } from '../../i18n/kui-locale.token';
import { KuiCalendarRange } from '../calendar-range/kui-calendar-range';
import { KuiCalendar } from './kui-calendar';
import type { KuiDateRange } from './kui-calendar.types';
import { KuiCalendarDay } from './kui-calendar-day';

@Component({
  imports: [KuiCalendar, KuiCalendarRange, KuiCalendarDay],
  template: `
    <kui-calendar [(value)]="value" [(viewDate)]="viewDate" [minDate]="minDate">
      @if (custom()) {
        <ng-template
          kuiCalendarDay
          let-date
          let-day="day"
          let-selected="selected"
          let-disabled="disabled"
          let-outside="outside"
          let-today="today"
        >
          <span
            class="cell"
            [class.is-selected]="selected"
            [class.is-disabled]="disabled"
            [class.is-outside]="outside"
            [class.is-today]="today"
          >
            <span aria-hidden="true">{{ day }}</span>
            <small>{{ price() * date.getDate() }} EUR</small>
          </span>
        </ng-template>
      }
    </kui-calendar>
    <kui-calendar-range [value]="range" [viewDate]="viewDate()">
      <ng-template kuiCalendarDay let-day="day" let-selected="selected">
        <b [class.is-selected]="selected">{{ day }}</b>
      </ng-template>
    </kui-calendar-range>
  `,
})
class DayTemplateHost {
  readonly custom = signal(true);
  readonly price = signal(10);
  readonly value = signal<Date | null>(new Date(2026, 4, 14));
  readonly viewDate = signal(new Date(2026, 4, 1));
  readonly minDate = new Date(2026, 4, 3);
  readonly range: KuiDateRange = { start: new Date(2026, 4, 10), end: new Date(2026, 4, 13) };
}

describe('KuiCalendarDay', () => {
  let fixture: ComponentFixture<DayTemplateHost>;
  let calendar: HTMLElement;
  let range: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [{ provide: KUI_LOCALE, useValue: 'en-US' }],
    });
    fixture = TestBed.createComponent(DayTemplateHost);
    fixture.detectChanges();
    const root = fixture.nativeElement as HTMLElement;
    calendar = root.querySelector('kui-calendar')!;
    range = root.querySelector('kui-calendar-range')!;
  });

  function days(root: HTMLElement): HTMLButtonElement[] {
    return Array.from(root.querySelectorAll<HTMLButtonElement>('.kui-calendar-day'));
  }

  /** The button of a day of May 2026; the grid starts on Sunday 26 April. */
  function may(root: HTMLElement, day: number): HTMLButtonElement {
    return days(root)[day + 4];
  }

  function numbers(root: HTMLElement, selector: string): (string | undefined)[] {
    return Array.from(root.querySelectorAll(selector), (item) =>
      (item.firstElementChild ?? item).textContent?.trim(),
    );
  }

  it('draws every day with the template and updates it', () => {
    expect(calendar.querySelectorAll('.kui-calendar-day-inner > .cell')).toHaveLength(42);
    expect(may(calendar, 7).querySelector('small')?.textContent).toBe('70 EUR');

    fixture.componentInstance.price.set(3);
    fixture.detectChanges();

    expect(may(calendar, 7).querySelector('small')?.textContent).toBe('21 EUR');
  });

  it('passes the state of the day to the template', () => {
    expect(numbers(calendar, '.is-selected')).toEqual(['14']);
    // 26 April to 2 May.
    expect(calendar.querySelectorAll('.is-disabled')).toHaveLength(7);
    // Five days of April and six of June.
    expect(calendar.querySelectorAll('.is-outside')).toHaveLength(11);

    fixture.componentInstance.viewDate.set(
      new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    );
    fixture.detectChanges();
    expect(numbers(calendar, '.is-today')).toEqual([String(new Date().getDate())]);
  });

  it('keeps the button, its name and its selection', () => {
    const button = may(calendar, 20);
    expect(button.getAttribute('aria-label')).toBe('Wednesday, May 20, 2026');

    button.querySelector('small')!.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getDate()).toBe(20);
    expect(numbers(calendar, '.is-selected')).toEqual(['20']);
  });

  it('describes each day by the drawn content with ids unique on the page', () => {
    const buttons = [...days(calendar), ...days(range)];
    const ids = buttons.map((button) => button.getAttribute('aria-describedby'));

    expect(new Set(ids).size).toBe(84);
    buttons.forEach((button, index) => {
      expect(document.getElementById(ids[index]!)).toBe(
        button.querySelector('.kui-calendar-day-inner'),
      );
    });
  });

  it('works in kui-calendar-range and marks the ends as selected', () => {
    expect(range.querySelectorAll('.kui-calendar-day-inner > b')).toHaveLength(42);
    expect(numbers(range, 'b.is-selected')).toEqual(['10', '13']);
  });

  it('draws the plain number without a description when there is no template', () => {
    fixture.componentInstance.custom.set(false);
    fixture.detectChanges();

    const button = may(calendar, 7);
    expect(button.querySelector('.kui-calendar-day-inner')?.innerHTML).not.toContain('span');
    expect(button.textContent?.trim()).toBe('7');
    expect(button.hasAttribute('aria-describedby')).toBe(false);
    expect(calendar.querySelector('.kui-calendar-day-inner[id]')).toBeNull();
  });
});
