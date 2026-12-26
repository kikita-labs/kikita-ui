import { CurrencyPipe } from '@angular/common';
import { Component, signal } from '@angular/core';

import { KuiCalendar, KuiCalendarDay } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';

/** Draws a price in every day cell; the date limits also disable months and years. */
@Component({
  selector: 'app-calendar-day-template',
  imports: [CurrencyPipe, KuiCalendar, KuiCalendarDay, PlaygroundExampleCard, TranslocoPipe],
  templateUrl: './calendar-day-template.html',
  styleUrl: './calendar-day-template.scss',
})
export class CalendarDayTemplate {
  protected readonly minDate = new Date(2026, 2, 10);
  protected readonly maxDate = new Date(2026, 7, 20);
  protected readonly value = signal<Date | null>(new Date(2026, 4, 14));
  protected readonly viewDate = signal(new Date(2026, 4, 1));

  /** Weekends cost more, so the prices differ inside a week. */
  protected priceOf(date: Date): number {
    return date.getDay() === 0 || date.getDay() === 6 ? 120 : 80 + (date.getDate() % 3) * 5;
  }
}
