import { afterEach, describe, expect, it, vi } from 'vitest';

import { normalizeCartesianSeries, normalizeSlices } from './chart-normalize.util';
import {
  computeAxisScale,
  computeDonutShares,
  computeGroupedDomain,
  computeNiceScale,
  computeScatterDomain,
  computeStackedDomain,
  isOnScale,
  thinTicks,
} from './chart-scale.util';

describe('computeNiceScale', () => {
  it('rounds the domain outward to step boundaries', () => {
    const scale = computeNiceScale(3, 47);
    expect(scale.min).toBeLessThanOrEqual(3);
    expect(scale.max).toBeGreaterThanOrEqual(47);
    expect(scale.ticks.length).toBeGreaterThan(1);
  });

  it('expands a degenerate min===max domain instead of dividing by zero', () => {
    const scale = computeNiceScale(10, 10);
    expect(scale.min).toBeLessThan(10);
    expect(scale.max).toBeGreaterThan(10);
    expect(Number.isFinite(scale.min)).toBe(true);
    expect(Number.isFinite(scale.max)).toBe(true);
  });

  it('handles an all-zero domain', () => {
    const scale = computeNiceScale(0, 0);
    expect(scale.min).toBe(-1);
    expect(scale.max).toBe(1);
  });

  it('widens a flat large value relative to its magnitude, not by one unit', () => {
    const scale = computeNiceScale(1_000_000, 1_000_000);

    expect(scale.min).toBeGreaterThan(800_000);
    expect(scale.max).toBeLessThan(1_200_000);
    expect(scale.ticks.length).toBeGreaterThan(2);
  });

  it('keeps distinct ticks for a tiny range instead of rounding them all to the same value', () => {
    const scale = computeNiceScale(0.0001, 0.0005);

    expect(new Set(scale.ticks).size).toBe(scale.ticks.length);
    expect(scale.ticks.length).toBeGreaterThan(2);
    expect(scale.min).toBeLessThanOrEqual(0.0001);
    expect(scale.max).toBeGreaterThanOrEqual(0.0005);
  });

  it('does not lose a step to floating point error', () => {
    const scale = computeNiceScale(0, 0.3);

    expect(scale.max).toBeCloseTo(0.3, 10);
    expect(scale.ticks.at(-1)).toBeCloseTo(0.3, 10);
  });

  it('falls back to a unit domain for non-finite input and swaps a reversed one', () => {
    expect(computeNiceScale(Number.NaN, 5).max).toBeGreaterThan(
      computeNiceScale(Number.NaN, 5).min,
    );
    expect(computeNiceScale(10, 0).min).toBeLessThanOrEqual(0);
    expect(computeNiceScale(10, 0).max).toBeGreaterThanOrEqual(10);
  });
});

describe('computeAxisScale', () => {
  const line = { chart: 'kui-line-chart', axis: 'y' } as const;
  const bar = { chart: 'kui-bar-chart', axis: 'y', keepDomain: true } as const;

  afterEach(() => vi.restoreAllMocks());

  it('equals the nice scale when nothing is fixed', () => {
    const domain = { min: 0, max: 47 };
    expect(computeAxisScale(domain, {}, line)).toEqual(computeNiceScale(0, 47));
  });

  it('uses both fixed ends exactly and puts ticks on round values inside them', () => {
    expect(computeAxisScale({ min: 0, max: 62 }, { min: 0, max: 100 }, line)).toEqual({
      min: 0,
      max: 100,
      ticks: [0, 20, 40, 60, 80, 100],
    });
    expect(computeAxisScale({ min: 0, max: 99.9 }, { min: 98, max: 100 }, line)).toEqual({
      min: 98,
      max: 100,
      ticks: [98, 98.5, 99, 99.5, 100],
    });
    expect(computeAxisScale({ min: 0, max: 50 }, { min: 3, max: 97 }, line)).toEqual({
      min: 3,
      max: 97,
      ticks: [20, 40, 60, 80],
    });
  });

  it('keeps the other end automatic', () => {
    expect(computeAxisScale({ min: 0, max: 62 }, { min: -10 }, line)).toEqual({
      min: -10,
      max: 70,
      ticks: [-10, 0, 10, 20, 30, 40, 50, 60, 70],
    });
    expect(computeAxisScale({ min: -12, max: 0 }, { max: 25 }, line)).toMatchObject({
      min: -20,
      max: 25,
    });
  });

  it('uses the step, from the fixed minimum or from zero', () => {
    expect(computeAxisScale({ min: 0, max: 3 }, { step: 1 }, line).ticks).toEqual([0, 1, 2, 3]);
    expect(computeAxisScale({ min: 0, max: 5 }, { min: 1, max: 5, step: 2 }, line).ticks).toEqual([
      1, 3, 5,
    ]);
    expect(computeAxisScale({ min: 0, max: 1 }, { step: 0.25 }, line).ticks).toEqual([
      0, 0.25, 0.5, 0.75, 1,
    ]);
    expect(
      computeAxisScale({ min: 0, max: 0 }, { min: -0.3, max: 0.3, step: 0.1 }, line).ticks,
    ).toEqual([-0.3, -0.2, -0.1, 0, 0.1, 0.2, 0.3]);
  });

  it('still gives a usable axis when the data lie beyond the fixed end or are flat', () => {
    const above = computeAxisScale({ min: 0, max: 100 }, { min: 200 }, line);
    expect(above.min).toBe(200);
    expect(above.max).toBeGreaterThan(200);

    const below = computeAxisScale({ min: 0, max: 0 }, { max: -5 }, line);
    expect(below.max).toBe(-5);
    expect(below.min).toBeLessThan(-5);

    expect(computeAxisScale({ min: 0, max: 0 }, { min: 0 }, line)).toMatchObject({
      min: 0,
      max: 1,
    });
  });

  it('ignores bounds and steps that make no sense, with one warning each', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const domain = { min: 0, max: 47 };
    const nice = computeNiceScale(0, 47);

    for (let run = 0; run < 2; run++) {
      expect(computeAxisScale(domain, { min: 9, max: 9 }, line)).toEqual(nice);
      expect(computeAxisScale(domain, { step: 0 }, line)).toEqual(nice);
      expect(computeAxisScale(domain, { step: -1 }, line)).toEqual(nice);
      expect(computeAxisScale(domain, { step: 0.01 }, line)).toEqual(nice);
    }
    expect(warn).toHaveBeenCalledTimes(4);

    expect(computeAxisScale(domain, { min: Number.NaN, max: Infinity }, line)).toEqual(nice);
  });

  it('lets a bar axis grow but never cut a bar or the zero line', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const domain = { min: 0, max: 47 };

    expect(computeAxisScale(domain, { max: 100 }, bar).max).toBe(100);
    expect(computeAxisScale(domain, { min: -20 }, bar).min).toBe(-20);
    expect(computeAxisScale(domain, { min: 10 }, bar).min).toBe(0);
    expect(computeAxisScale(domain, { max: 30 }, bar).max).toBeGreaterThanOrEqual(47);
    // A stack of 100 percent whose sum carries floating point noise is not cut.
    expect(computeAxisScale({ min: 0, max: 100 + 1e-13 }, { max: 100 }, bar).max).toBe(100);
  });

  it('keeps a value on the scale in spite of floating point noise', () => {
    const scale = computeNiceScale(0, 0.1 + 0.2);

    expect(isOnScale(scale, 0.1 + 0.2)).toBe(true);
    expect(isOnScale(scale, 0.31)).toBe(false);
  });
});

describe('computeGroupedDomain', () => {
  it('always includes zero even when all values are positive', () => {
    const series = normalizeCartesianSeries(
      [{ name: 'A', data: [10, 20, 30] }],
      ['a', 'b', 'c'],
      'line',
    );
    expect(computeGroupedDomain(series)).toEqual({ min: 0, max: 30 });
  });

  it('does not clamp negative values to zero', () => {
    const series = normalizeCartesianSeries(
      [{ name: 'A', data: [-10, 5, -20] }],
      ['a', 'b', 'c'],
      'line',
    );
    expect(computeGroupedDomain(series)).toEqual({ min: -20, max: 5 });
  });

  it('ignores gaps', () => {
    const series = normalizeCartesianSeries(
      [{ name: 'A', data: [10, null, 30] }],
      ['a', 'b', 'c'],
      'line',
    );
    expect(computeGroupedDomain(series)).toEqual({ min: 0, max: 30 });
  });
});

describe('computeStackedDomain', () => {
  it('sums positive values across series per category, not per-series max', () => {
    const series = normalizeCartesianSeries(
      [
        { name: 'A', data: [60] },
        { name: 'B', data: [70] },
      ],
      ['q1'],
      'bar',
    );
    expect(computeStackedDomain(series, 1)).toEqual({ min: 0, max: 130 });
  });

  it('accumulates positive and negative stacks separately (diverging)', () => {
    const series = normalizeCartesianSeries(
      [
        { name: 'A', data: [40] },
        { name: 'B', data: [-30] },
        { name: 'C', data: [-10] },
      ],
      ['q1'],
      'bar',
    );
    expect(computeStackedDomain(series, 1)).toEqual({ min: -40, max: 40 });
  });

  it('treats the missing values of a short series as gaps', () => {
    const series = normalizeCartesianSeries(
      [
        { id: 'a', name: 'A', data: [60, 10, 5] },
        { id: 'b', name: 'B', data: [70] },
      ],
      ['q1', 'q2', 'q3'],
      'bar',
    );
    expect(computeStackedDomain(series, 3)).toEqual({ min: 0, max: 130 });
  });

  it('excludes a hidden series from the stacked sum (collapses the stack)', () => {
    const series = normalizeCartesianSeries(
      [
        { id: 'a', name: 'A', data: [60] },
        { id: 'b', name: 'B', data: [70] },
      ],
      ['q1'],
      'bar',
    );
    expect(computeStackedDomain(series, 1, new Set(['b']))).toEqual({ min: 0, max: 60 });
  });
});

describe('thinTicks', () => {
  it('returns every index when they all fit', () => {
    expect(thinTicks(5, 500, 50)).toEqual([0, 1, 2, 3, 4]);
  });

  it('thins dense categories down to what fits, always keeping the last index', () => {
    const indices = thinTicks(120, 600, 50);
    expect(indices.length).toBeLessThan(120);
    expect(indices[0]).toBe(0);
    expect(indices.at(-1)).toBe(119);
  });

  it('handles zero and one category without throwing', () => {
    expect(thinTicks(0, 500, 50)).toEqual([]);
    expect(thinTicks(1, 500, 50)).toEqual([0]);
  });

  it('drops the second-to-last tick instead of rendering it too close to the forced last one', () => {
    // categoryCount=120, availableWidth=600, minLabelWidth=50 -> step lands the natural last tick
    // at index 110, only ~45 viewBox units before the forced index 119 -- under minLabelWidth, so
    // it must be dropped rather than left to visually collide with the edge-anchored last label.
    const indices = thinTicks(120, 600, 50);
    const pxPerCategory = 600 / 119;
    const gap = (indices.at(-1)! - indices.at(-2)!) * pxPerCategory;
    expect(gap).toBeGreaterThanOrEqual(50);
  });
});

describe('computeDonutShares', () => {
  it('computes proportional shares', () => {
    const slices = normalizeSlices([
      { label: 'Free', value: 25 },
      { label: 'Pro', value: 75 },
    ]);
    const shares = computeDonutShares(slices);
    expect(shares[0].share).toBeCloseTo(0.25);
    expect(shares[1].share).toBeCloseTo(0.75);
  });

  it('gives every slice a share of 0 for an all-zero total, instead of inventing equal arcs', () => {
    const slices = normalizeSlices([
      { label: 'Free', value: 0 },
      { label: 'Pro', value: 0 },
    ]);
    const shares = computeDonutShares(slices);
    expect(shares.map((entry) => entry.share)).toEqual([0, 0]);
  });

  it('draws nothing for a single all-zero slice', () => {
    const slices = normalizeSlices([{ label: 'Only', value: 0 }]);
    expect(computeDonutShares(slices)[0].share).toBe(0);
  });

  it('draws nothing when only zero-valued slices stay visible after hiding the rest', () => {
    const slices = normalizeSlices([
      { id: 'a', label: 'A', value: 0 },
      { id: 'b', label: 'B', value: 40 },
    ]);

    expect(computeDonutShares(slices, new Set(['b'])).map((entry) => entry.share)).toEqual([0]);
  });

  it('recomputes shares excluding hidden slices from both the total and the result', () => {
    const slices = normalizeSlices([
      { id: 'a', label: 'A', value: 25 },
      { id: 'b', label: 'B', value: 25 },
      { id: 'c', label: 'C', value: 50 },
    ]);
    const shares = computeDonutShares(slices, new Set(['b']));
    expect(shares).toHaveLength(2);
    expect(shares[0].share).toBeCloseTo(1 / 3);
    expect(shares[1].share).toBeCloseTo(2 / 3);
  });

  it('returns an empty list for an empty slices array without dividing by zero', () => {
    expect(computeDonutShares([])).toEqual([]);
  });
});

describe('computeScatterDomain', () => {
  it('computes the data extent for the given accessor, not forced through zero', () => {
    const series = [
      {
        points: [
          { x: 20, y: 30000 },
          { x: 80, y: 150000 },
        ],
      },
    ];
    expect(computeScatterDomain(series, 'x')).toEqual({ min: 20, max: 80 });
    expect(computeScatterDomain(series, 'y')).toEqual({ min: 30000, max: 150000 });
  });

  it('spans across every series regardless of hidden state (caller filters before calling)', () => {
    const series = [{ points: [{ x: 1, y: 1 }] }, { points: [{ x: 9, y: 9 }] }];
    expect(computeScatterDomain(series, 'x')).toEqual({ min: 1, max: 9 });
  });

  it('returns a zero domain for no points instead of Infinity', () => {
    expect(computeScatterDomain([], 'x')).toEqual({ min: 0, max: 0 });
    expect(computeScatterDomain([{ points: [] }], 'x')).toEqual({ min: 0, max: 0 });
  });
});
