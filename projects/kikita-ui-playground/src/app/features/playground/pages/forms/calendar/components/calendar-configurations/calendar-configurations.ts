import { Component, signal, ViewEncapsulation } from '@angular/core';

import { KuiCalendar, type KuiCalendarDayClass, KuiText } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';

/** Groups Calendar's optional footer, date constraints, locale, and per-date class inputs. */
@Component({
  selector: 'app-calendar-configurations',
  imports: [KuiCalendar, KuiText, PlaygroundExampleCard, TranslocoPipe],
  templateUrl: './calendar-configurations.html',
  styleUrl: './calendar-configurations.scss',
  // The marked-day rule has to reach the day buttons inside `kui-calendar`.
  encapsulation: ViewEncapsulation.None,
})
export class CalendarConfigurations {
  protected readonly minSelectableDate = new Date(2026, 4, 8);
  protected readonly maxSelectableDate = new Date(2026, 4, 24);
  protected readonly disabledDates = [new Date(2026, 4, 18)];

  protected readonly footerValue = signal<Date | null>(new Date(2026, 4, 25));
  protected readonly footerViewDate = signal(new Date(2026, 4, 1));
  protected readonly constrainedValue = signal<Date | null>(new Date(2026, 4, 14));
  protected readonly constrainedViewDate = signal(new Date(2026, 4, 1));
  protected readonly englishValue = signal<Date | null>(new Date(2026, 4, 12));
  protected readonly englishViewDate = signal(new Date(2026, 4, 1));
  protected readonly russianValue = signal<Date | null>(new Date(2026, 4, 12));
  protected readonly russianViewDate = signal(new Date(2026, 4, 1));
  protected readonly markedViewDate = signal(new Date(2026, 4, 1));
  protected readonly markedDayClass: KuiCalendarDayClass = (date) =>
    date.getMonth() === 4 && (date.getDate() === 1 || date.getDate() === 9)
      ? 'calendar-configurations__day--marked'
      : '';
}
