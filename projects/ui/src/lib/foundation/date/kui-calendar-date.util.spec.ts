import { describe, expect, it } from 'vitest';

import { addMonths, addYears } from './kui-calendar-date.util';

describe('calendar date helpers', () => {
  it('keeps the day inside the target month', () => {
    expect(addMonths(new Date(2026, 0, 31), 1)).toEqual(new Date(2026, 1, 28));
    expect(addMonths(new Date(2028, 2, 31), -1)).toEqual(new Date(2028, 1, 29));
    expect(addMonths(new Date(2026, 0, 15), 12)).toEqual(new Date(2027, 0, 15));
    expect(addMonths(new Date(2026, 0, 31), -2)).toEqual(new Date(2025, 10, 30));
  });

  it('moves 29 February to 28 February in a common year', () => {
    expect(addYears(new Date(2028, 1, 29), 1)).toEqual(new Date(2029, 1, 28));
    expect(addYears(new Date(2028, 1, 29), 4)).toEqual(new Date(2032, 1, 29));
  });
});
