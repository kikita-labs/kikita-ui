import { CurrencyPipe } from '@angular/common';
import { Component, signal } from '@angular/core';

import { KuiCalendarDay, KuiCalendarRange, type KuiDateRange } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';

/** Draws a price in every day cell; the date limits also disable months and years. */
@Component({
  selector: 'app-calendar-range-day-template',
  imports: [CurrencyPipe, KuiCalendarRange, KuiCalendarDay, PlaygroundExampleCard, TranslocoPipe],
  templateUrl: './calendar-range-day-template.html',
  styleUrl: './calendar-range-day-template.scss',
})
export class CalendarRangeDayTemplate {
  protected readonly minDate = new Date(2026, 2, 10);
  protected readonly maxDate = new Date(2026, 7, 20);
  protected readonly value = signal<KuiDateRange | null>({
    start: new Date(2026, 4, 12),
    end: new Date(2026, 4, 15),
  });
  protected readonly viewDate = signal(new Date(2026, 4, 1));

  /** Weekends cost more, so the prices differ inside a week. */
  protected priceOf(date: Date): number {
    return date.getDay() === 0 || date.getDay() === 6 ? 120 : 80 + (date.getDate() % 3) * 5;
  }
}
