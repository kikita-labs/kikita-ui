import { Directive, inject, TemplateRef } from '@angular/core';

/** Template context exposed by `ng-template[kuiCalendarDay]`. */
export interface KuiCalendarDayContext {
  /** The date of the cell, at local midnight. */
  readonly $implicit: Date;

  /** The day of the month, as the calendar draws it without a template. */
  readonly day: string;

  /** The selected day; in `kui-calendar-range`, the start and the end of the range. */
  readonly selected: boolean;

  /** The day cannot be picked because of `minDate`, `maxDate` or `disabledDates`. */
  readonly disabled: boolean;

  /** The current day. */
  readonly today: boolean;

  /** The day belongs to the previous or the next month. */
  readonly outside: boolean;
}

/**
 * Marks an `<ng-template>` inside `kui-calendar` or `kui-calendar-range` that draws the content of
 * every day cell, for example a price under the number. The calendar keeps the button around it with
 * its states, keyboard and accessible name (the full date), and describes the button by the content.
 * Do not put links, buttons or other interactive elements inside.
 *
 * @example
 * ```html
 * <kui-calendar [(value)]="date">
 *   <ng-template kuiCalendarDay let-date let-day="day">
 *     <span class="day">
 *       <span aria-hidden="true">{{ day }}</span>
 *       <small>{{ priceOf(date) }}</small>
 *     </span>
 *   </ng-template>
 * </kui-calendar>
 * ```
 */
@Directive({ selector: 'ng-template[kuiCalendarDay]' })
export class KuiCalendarDay {
  /** @internal Read by the calendars. */
  readonly templateRef = inject<TemplateRef<KuiCalendarDayContext>>(TemplateRef);

  /** Lets templates type-check `let-date` and the other variables against {@link KuiCalendarDayContext}. */
  static ngTemplateContextGuard(
    _directive: KuiCalendarDay,
    _context: unknown,
  ): _context is KuiCalendarDayContext {
    return true;
  }
}
