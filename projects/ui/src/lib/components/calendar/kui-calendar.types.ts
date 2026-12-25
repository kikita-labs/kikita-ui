/** Visual density of `kui-calendar` / `kui-calendar-range`. `sm` is a compact variant for sidebars/filters. */
export type KuiCalendarSize = 'md' | 'sm';

/**
 * A date range selection, the value shape of `kui-calendar-range`. `end` is `null` while the
 * range is still open (only the start date has been picked).
 */
export interface KuiDateRange {
  start: Date;
  end: Date | null;
}

/** Predicate used by the `disabledDates` input on `kui-calendar` / `kui-calendar-range`. */
export type KuiCalendarDisabledPredicate = (date: Date) => boolean;

/**
 * Returns the CSS class names, separated by spaces, to add to the day button of `date`, or an empty
 * string, `null` or `undefined` for none. Used by the `dayClass` input on `kui-calendar` / `kui-calendar-range`.
 */
export type KuiCalendarDayClass = (date: Date) => string | null | undefined;
