import {
  isKuiTimeWithin,
  KuiTimeAvailability,
  type KuiTimeRules,
} from './kui-time-availability.util';

const at = (hour: number, minute = 0): number => hour * 3600 + minute * 60;
const range = (count: number, step = 1): number[] =>
  Array.from({ length: Math.ceil(count / step) }, (_, index) => index * step);

function availability(rules: Partial<KuiTimeRules>): KuiTimeAvailability {
  return new KuiTimeAvailability({
    hours: range(24),
    minutes: range(60),
    seconds: [0],
    min: undefined,
    max: undefined,
    disabledHours: () => [],
    disabledMinutes: () => [],
    disabledSeconds: () => [],
    ...rules,
  });
}

describe('isKuiTimeWithin', () => {
  it('compares with one or both inclusive bounds', () => {
    expect(isKuiTimeWithin(at(9), at(9), at(17))).toBe(true);
    expect(isKuiTimeWithin(at(17), at(9), at(17))).toBe(true);
    expect(isKuiTimeWithin(at(18), at(9), at(17))).toBe(false);
    expect(isKuiTimeWithin(at(8), at(9), undefined)).toBe(false);
    expect(isKuiTimeWithin(at(8), undefined, at(9))).toBe(true);
    expect(isKuiTimeWithin(at(9), at(9), at(9))).toBe(true);
    expect(isKuiTimeWithin(at(10), at(9), at(9))).toBe(false);
  });

  it('wraps over midnight when min is later than max', () => {
    const within = (time: number): boolean => isKuiTimeWithin(time, at(22), at(6));

    expect([at(22), at(23, 59), at(0), at(6)].map(within)).toEqual([true, true, true, true]);
    expect([at(6, 1), at(12), at(21, 59)].map(within)).toEqual([false, false, false]);
  });
});

describe('KuiTimeAvailability.first', () => {
  it('returns the earliest available time of the day', () => {
    expect(availability({ min: at(9, 30) }).first()).toEqual({ hour: 9, minute: 30, second: 0 });
    expect(availability({ disabledHours: () => range(24) }).first()).toEqual({
      hour: 0,
      minute: 0,
      second: 0,
    });
  });

  it('starts at min in a range over midnight', () => {
    const night = { min: at(22, 40), max: at(6) };

    expect(availability(night).first()).toEqual({ hour: 22, minute: 40, second: 0 });
    expect(availability({ ...night, minutes: range(60, 15) }).first()).toEqual({
      hour: 22,
      minute: 45,
      second: 0,
    });
    expect(availability({ ...night, disabledHours: () => [22, 23] }).first()).toEqual({
      hour: 0,
      minute: 0,
      second: 0,
    });
    expect(availability({ min: at(22, 40), max: at(22, 10) }).first()).toEqual({
      hour: 22,
      minute: 40,
      second: 0,
    });
  });
});
