import type { Type } from '@angular/core';
import { Component, signal } from '@angular/core';
import type { ComponentFixture } from '@angular/core/testing';
import { TestBed } from '@angular/core/testing';

import { describe, expect, it } from 'vitest';

import { KuiBarChart } from './bar/kui-bar-chart';
import type { KuiChartPointClick } from './chart.types';
import { KuiDonutChart } from './donut/kui-donut-chart';
import { KuiLineChart } from './line/kui-line-chart';
import { KuiScatterChart } from './scatter/kui-scatter-chart';

class ClickHost {
  readonly clicks: KuiChartPointClick[] = [];
  readonly toggle = signal<boolean | undefined>(undefined);
  readonly cartesian = [
    { id: 'a', name: 'Alpha', data: [1, null, 3] },
    { name: 'Beta', data: [4, 5, 6] },
  ];
  readonly categories = ['q1', 'q2', 'q3'];
  readonly scatter = [
    {
      id: 'a',
      name: 'Alpha',
      points: [
        { x: Number.NaN, y: 1 },
        { x: 5, y: 2 },
        { x: 1, y: 3 },
      ],
    },
  ];
  readonly slices = [
    { label: 'Refunds', value: -1 },
    { id: 'x', label: 'Free', value: 60 },
    { label: 'Pro', value: 40 },
  ];
}

@Component({
  imports: [KuiBarChart],
  template: `<kui-bar-chart
    [series]="cartesian"
    [categories]="categories"
    [legend]="false"
    [tableToggle]="toggle()"
    (pointClick)="clicks.push($event)"
  />`,
})
class BarHost extends ClickHost {}

@Component({
  imports: [KuiLineChart],
  template: `<kui-line-chart
    [series]="cartesian"
    [categories]="categories"
    [legend]="false"
    [tableToggle]="toggle()"
    (pointClick)="clicks.push($event)"
  />`,
})
class LineHost extends ClickHost {}

@Component({
  imports: [KuiScatterChart],
  template: `<kui-scatter-chart
    [series]="scatter"
    [legend]="false"
    [tableToggle]="toggle()"
    (pointClick)="clicks.push($event)"
  />`,
})
class ScatterHost extends ClickHost {}

@Component({
  imports: [KuiDonutChart],
  template: `<kui-donut-chart
    [slices]="slices"
    [legend]="false"
    [tableToggle]="toggle()"
    (pointClick)="clicks.push($event)"
  />`,
})
class DonutHost extends ClickHost {}

@Component({
  imports: [KuiBarChart],
  template: `<kui-bar-chart [series]="cartesian" [categories]="categories" />`,
})
class SilentHost extends ClickHost {}

function setup(host: Type<ClickHost>): ComponentFixture<ClickHost> {
  const fixture = TestBed.createComponent(host);
  fixture.detectChanges();

  return fixture;
}

function marks(fixture: ComponentFixture<unknown>): Element[] {
  return Array.from(
    (fixture.nativeElement as HTMLElement).querySelectorAll<Element>('[data-kui-mark]'),
  );
}

function key(target: Element, name: string, repeat = false): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key: name,
    repeat,
    bubbles: true,
    cancelable: true,
  });
  target.dispatchEvent(event);

  return event;
}

const CASES: readonly {
  readonly name: string;
  readonly host: Type<ClickHost>;
  readonly second: KuiChartPointClick;
}[] = [
  {
    name: 'kui-bar-chart',
    host: BarHost,
    second: { seriesName: 'Beta', categoryLabel: 'q1', value: 4, seriesId: 'Beta', index: 0 },
  },
  {
    name: 'kui-line-chart',
    host: LineHost,
    second: { seriesName: 'Beta', categoryLabel: 'q1', value: 4, seriesId: 'Beta', index: 0 },
  },
  {
    // Points are walked by x, while `index` stays the position in the given data.
    name: 'kui-scatter-chart',
    host: ScatterHost,
    second: { seriesName: 'Alpha', x: 5, y: 2, value: 2, r: undefined, seriesId: 'a', index: 1 },
  },
  {
    name: 'kui-donut-chart',
    host: DonutHost,
    second: { seriesName: 'Pro', value: 40, seriesId: 'Pro', index: 2 },
  },
];

for (const { name, host, second } of CASES) {
  describe(`${name} pointClick`, () => {
    it('emits the datum of a clicked mark', () => {
      const fixture = setup(host);
      marks(fixture)[1].dispatchEvent(new MouseEvent('click', { bubbles: true }));

      expect(fixture.componentInstance.clicks).toEqual([second]);
    });

    it('emits the focused mark on Enter and Space, once while the key is held', () => {
      const fixture = setup(host);
      const mark = marks(fixture)[1];
      mark.dispatchEvent(new FocusEvent('focus'));

      expect(key(mark, 'Enter').defaultPrevented).toBe(true);
      expect(key(mark, 'Enter', true).defaultPrevented).toBe(true);
      expect(key(mark, ' ').defaultPrevented).toBe(true);
      expect(fixture.componentInstance.clicks).toEqual([second, second]);
    });

    it('exposes the marks as buttons while it is listened to', () => {
      expect(marks(setup(host)).every((mark) => mark.getAttribute('role') === 'button')).toBe(true);
    });
  });

  describe(`${name} tableToggle`, () => {
    it('hides the table button, and the empty toolbar with it', () => {
      const fixture = setup(host);
      const root = fixture.nativeElement as HTMLElement;
      root.querySelector<HTMLElement>('.kui-chart__toolbar button')?.click();
      fixture.detectChanges();
      expect(root.querySelector('table')).not.toBeNull();

      fixture.componentInstance.toggle.set(false);
      fixture.detectChanges();

      expect(root.querySelector('.kui-chart__toolbar')).toBeNull();
      // Without the button nobody could leave the table, so the graphic is back.
      expect(root.querySelector('table')).toBeNull();
      expect(marks(fixture).length).toBeGreaterThan(0);
    });
  });
}

describe('a chart nobody listens to', () => {
  it('keeps its marks as graphics and leaves Enter and Space to the page', () => {
    const fixture = setup(SilentHost);
    const mark = marks(fixture)[0];

    expect(mark.getAttribute('role')).toBe('graphics-symbol img');
    expect(key(mark, 'Enter').defaultPrevented).toBe(false);
    expect(key(mark, ' ').defaultPrevented).toBe(false);
  });
});
