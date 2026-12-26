import type { Type } from '@angular/core';
import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { describe, expect, it } from 'vitest';

import { KuiBarChart } from './bar/kui-bar-chart';
import type { KuiChartCartesianSeries, KuiChartScatterSeries, KuiChartSlice } from './chart.types';
import { KuiDonutChart } from './donut/kui-donut-chart';
import { KuiLineChart } from './line/kui-line-chart';
import { KuiScatterChart } from './scatter/kui-scatter-chart';

const SERIES: readonly KuiChartCartesianSeries[] = [{ name: 'A', data: [10, 20, 30] }];
const CATEGORIES = ['Mon', 'Tue', 'Wed'];

class HeightHost {
  readonly height = signal<unknown>(undefined);
  readonly loading = signal(false);
  readonly empty = signal(false);
  readonly categories = CATEGORIES;
  series(): readonly KuiChartCartesianSeries[] {
    return this.empty() ? [] : SERIES;
  }
}

@Component({
  imports: [KuiLineChart],
  template: `<kui-line-chart
    size="lg"
    [height]="height()"
    [loading]="loading()"
    [series]="series()"
    [categories]="categories"
  />`,
})
class LineHost extends HeightHost {}

@Component({
  imports: [KuiBarChart],
  template: `<kui-bar-chart
    size="lg"
    [height]="height()"
    [loading]="loading()"
    [series]="series()"
    [categories]="categories"
  />`,
})
class BarHost extends HeightHost {}

@Component({
  imports: [KuiScatterChart],
  template: `<kui-scatter-chart
    size="lg"
    [height]="height()"
    [loading]="loading()"
    [series]="points()"
  />`,
})
class ScatterHost extends HeightHost {
  points(): readonly KuiChartScatterSeries[] {
    return this.empty()
      ? []
      : [
          {
            name: 'A',
            points: [
              { x: 1, y: 0 },
              { x: 2, y: 30 },
            ],
          },
        ];
  }
}

@Component({
  imports: [KuiDonutChart],
  template: `<kui-donut-chart
    size="lg"
    [height]="height()"
    [loading]="loading()"
    [slices]="slices()"
  />`,
})
class DonutHost extends HeightHost {
  slices(): readonly KuiChartSlice[] {
    return this.empty()
      ? []
      : [
          { label: 'A', value: 1 },
          { label: 'B', value: 2 },
        ];
  }
}

function create(host: Type<HeightHost>): ComponentFixture<HeightHost> {
  const fixture = TestBed.createComponent(host);
  fixture.detectChanges();
  return fixture;
}

function query<T extends Element = SVGElement>(
  fixture: ComponentFixture<unknown>,
  selector: string,
): T {
  return (fixture.nativeElement as HTMLElement).querySelector(selector) as T;
}

describe('Chart height', () => {
  const cartesian: readonly (readonly [string, Type<HeightHost>])[] = [
    ['line', LineHost],
    ['bar', BarHost],
    ['scatter', ScatterHost],
  ];

  it.each(cartesian)('sets the height of the %s chart in pixels and wins over size', (_, host) => {
    const fixture = create(host);
    const svg = () => query(fixture, 'svg.kui-chart__svg');

    expect(svg().style.height).toBe('360px');

    fixture.componentInstance.height.set(144);
    fixture.detectChanges();

    expect(svg().style.height).toBe('144px');
    expect(svg().getAttribute('viewBox')).toBe('0 0 640 144');
    // The plot is laid out in the new height: no axis line runs past it.
    const ends = Array.from(svg().querySelectorAll('.kui-chart__axis-line'), (line) =>
      Number(line.getAttribute('y2')),
    );
    expect(Math.max(...ends)).toBeLessThan(144);
    expect(Math.max(...ends)).toBeGreaterThan(100);
  });

  it('makes the donut a square of that side at most', () => {
    const fixture = create(DonutHost);
    const svg = () => query(fixture, 'svg.kui-chart__svg');
    expect(svg().style.maxHeight).toBe('');

    fixture.componentInstance.height.set(144);
    fixture.detectChanges();

    expect(svg().getAttribute('viewBox')).toBe('0 0 144 144');
    expect(svg().style.maxHeight).toBe('144px');
  });

  it.each([...cartesian, ['donut', DonutHost] as const])(
    'keeps the height of the %s chart while it loads and when it is empty',
    (_, host) => {
      const fixture = create(host);
      fixture.componentInstance.height.set(144);
      fixture.componentInstance.empty.set(true);
      fixture.detectChanges();
      expect(query<HTMLElement>(fixture, '.kui-chart__empty').style.height).toBe('144px');

      fixture.componentInstance.loading.set(true);
      fixture.detectChanges();
      const bars = query<HTMLElement>(fixture, '.kui-chart__loading-bars');
      const skeleton = bars ?? query(fixture, '[role="status"] svg');
      expect(skeleton.style.height || skeleton.style.maxHeight).toBe('144px');
    },
  );

  it.each([0, -10, Number.NaN, 'tall', null])('ignores the height %s', (value) => {
    const fixture = create(LineHost);
    fixture.componentInstance.height.set(value);
    fixture.detectChanges();

    expect(query(fixture, 'svg.kui-chart__svg').style.height).toBe('360px');
  });

  it.each([
    ['line', LineHost],
    ['scatter', ScatterHost],
  ] as const)('drops the value labels of a low %s chart that would touch', (_, host) => {
    const fixture = create(host);
    const positions = () =>
      Array.from(
        (fixture.nativeElement as HTMLElement).querySelectorAll('.kui-chart__axis-text--y'),
        (label) => Number(label.getAttribute('y')),
      );
    const all = positions().length;

    fixture.componentInstance.height.set(80);
    fixture.detectChanges();

    const low = positions();
    expect(low.length).toBeGreaterThan(1);
    expect(low.length).toBeLessThan(all);
    low.slice(1).forEach((y, index) => expect(low[index] - y).toBeGreaterThanOrEqual(16));
  });
});
