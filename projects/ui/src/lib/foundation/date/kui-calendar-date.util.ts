/** @internal Date-only (no time-of-day) helpers used by `kui-calendar`. */

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function isSameDay(a: Date | null, b: Date | null): boolean {
  return (
    !!a &&
    !!b &&
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function addDays(date: Date, amount: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);
  return result;
}

/** Moves by whole months and keeps the day inside the target month: 31 January + 1 = 28 February. */
export function addMonths(date: Date, amount: number): Date {
  const result = new Date(date);
  const day = result.getDate();

  result.setDate(1);
  result.setMonth(result.getMonth() + amount);
  result.setDate(Math.min(day, daysInMonth(result)));

  return result;
}

/** Moves by whole years; 29 February becomes 28 February in a common year. */
export function addYears(date: Date, amount: number): Date {
  return addMonths(date, amount * 12);
}

function daysInMonth(date: Date): number {
  const last = new Date(date);
  last.setMonth(last.getMonth() + 1, 0);

  return last.getDate();
}

/** Index (0-based) of `date` within a week that starts on `firstDayOfWeek` (0 = Sunday). */
export function weekdayIndex(date: Date, firstDayOfWeek: number): number {
  return (date.getDay() - firstDayOfWeek + 7) % 7;
}

export function startOfWeek(date: Date, firstDayOfWeek: number): Date {
  return addDays(date, -weekdayIndex(date, firstDayOfWeek));
}

export function decadeStart(year: number): number {
  return Math.floor((year - 1) / 10) * 10 + 1;
}
