/** Hours, minutes and seconds of one time of day. */
export interface KuiTimeOfDay {
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
}

/** What the columns of a time picker offer and what is excluded from them. */
export interface KuiTimeRules {
  /** Offered hours in 24-hour form. */
  readonly hours: readonly number[];
  readonly minutes: readonly number[];
  /** Offered seconds; `[0]` while the seconds column is hidden. */
  readonly seconds: readonly number[];
  /** Inclusive bounds in seconds since midnight. See {@link isKuiTimeWithin}. */
  readonly min: number | undefined;
  readonly max: number | undefined;
  readonly disabledHours: () => readonly number[];
  readonly disabledMinutes: (hour: number) => readonly number[];
  readonly disabledSeconds: (hour: number, minute: number) => readonly number[];
}

/**
 * @internal
 * Answers which times can be picked. An hour is available when at least one of its minutes is, and a
 * minute when at least one of its seconds is, so `min = 09:30` leaves 9 o'clock reachable.
 */
export class KuiTimeAvailability {
  private readonly disabledMinutes = new Map<number, readonly number[]>();

  constructor(private readonly rules: KuiTimeRules) {}

  isSecondAvailable(hour: number, minute: number, second: number): boolean {
    const { min, max } = this.rules;
    const time = hour * 3600 + minute * 60 + second;

    return (
      isKuiTimeWithin(time, min, max) && !this.rules.disabledSeconds(hour, minute).includes(second)
    );
  }

  isMinuteAvailable(hour: number, minute: number): boolean {
    let disabled = this.disabledMinutes.get(hour);
    if (!disabled) {
      disabled = this.rules.disabledMinutes(hour);
      this.disabledMinutes.set(hour, disabled);
    }

    return (
      !disabled.includes(minute) &&
      this.rules.seconds.some((second) => this.isSecondAvailable(hour, minute, second))
    );
  }

  isHourAvailable(hour: number): boolean {
    return (
      !this.rules.disabledHours().includes(hour) &&
      this.rules.minutes.some((minute) => this.isMinuteAvailable(hour, minute))
    );
  }

  /**
   * The earliest available time, or midnight when nothing is available. A range over midnight begins
   * at `min`, so the hours after midnight come last.
   */
  first(): KuiTimeOfDay {
    const { min, max } = this.rules;
    const afterMin = crossesMidnight(min, max) ? this.firstFrom(min!) : undefined;

    return afterMin ?? this.firstFrom(0) ?? { hour: 0, minute: 0, second: 0 };
  }

  private firstFrom(start: number): KuiTimeOfDay | undefined {
    for (const hour of this.rules.hours) {
      if ((hour + 1) * 3600 <= start || !this.isHourAvailable(hour)) continue;

      for (const minute of this.rules.minutes) {
        if (!this.isMinuteAvailable(hour, minute)) continue;

        const second = this.rules.seconds.find(
          (item) =>
            toSeconds({ hour, minute, second: item }) >= start &&
            this.isSecondAvailable(hour, minute, item),
        );
        if (second !== undefined) return { hour, minute, second };
      }
    }

    return undefined;
  }

  /**
   * Keeps the hour (and the minute when it is available) and moves the smaller fields to their
   * nearest available value. `undefined` when the hour has no available time.
   */
  settle(time: KuiTimeOfDay): KuiTimeOfDay | undefined {
    const { hour } = time;
    if (!this.isHourAvailable(hour)) return undefined;

    const minute = this.isMinuteAvailable(hour, time.minute)
      ? time.minute
      : nearest(
          this.rules.minutes.filter((item) => this.isMinuteAvailable(hour, item)),
          time.minute,
        );
    if (minute === undefined) return undefined;

    const second = this.isSecondAvailable(hour, minute, time.second)
      ? time.second
      : nearest(
          this.rules.seconds.filter((item) => this.isSecondAvailable(hour, minute, item)),
          time.second,
        );

    return second === undefined ? undefined : { hour, minute, second };
  }

  /** The available offered time closest to `time`, or `undefined` when nothing is available. */
  closest(time: KuiTimeOfDay): KuiTimeOfDay | undefined {
    const target = toSeconds(time);
    let best: KuiTimeOfDay | undefined;

    for (const hour of this.rules.hours) {
      if (!this.isHourAvailable(hour)) continue;

      for (const minute of this.rules.minutes) {
        if (!this.isMinuteAvailable(hour, minute)) continue;

        const second = nearest(
          this.rules.seconds.filter((item) => this.isSecondAvailable(hour, minute, item)),
          time.second,
        );
        if (second === undefined) continue;

        const candidate = { hour, minute, second };
        if (!best || Math.abs(toSeconds(candidate) - target) < Math.abs(toSeconds(best) - target)) {
          best = candidate;
        }
      }
    }

    return best;
  }
}

/**
 * Whether a time of day lies in `[min, max]`, all in seconds since midnight. A `min` later than `max`
 * means a range over midnight, the same as for a native `input type="time"`: 22:00 to 06:00 holds
 * 23:00 and 05:00.
 */
export function isKuiTimeWithin(
  time: number,
  min: number | undefined,
  max: number | undefined,
): boolean {
  const afterMin = min === undefined || time >= min;
  const beforeMax = max === undefined || time <= max;

  return crossesMidnight(min, max) ? afterMin || beforeMax : afterMin && beforeMax;
}

/** Seconds since midnight; the date part is ignored. */
export function timeOfDaySeconds(date: Date): number {
  return date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
}

function crossesMidnight(min: number | undefined, max: number | undefined): boolean {
  return min !== undefined && max !== undefined && min > max;
}

function toSeconds(time: KuiTimeOfDay): number {
  return time.hour * 3600 + time.minute * 60 + time.second;
}

function nearest(values: readonly number[], target: number): number | undefined {
  return values.reduce<number | undefined>(
    (best, value) =>
      best === undefined || Math.abs(value - target) < Math.abs(best - target) ? value : best,
    undefined,
  );
}
