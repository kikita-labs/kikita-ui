import { Component, input, signal } from '@angular/core';

import {
  KuiBarChart,
  KuiDonutChart,
  KuiLineChart,
  KuiScatterChart,
  KuiText,
} from '@kikita-labs/ui';

import { TranslocoPipe } from '@jsverse/transloco';
import type { KuiChartPointClick } from '@kikita-labs/ui';

import type { ChartCatalogueData } from '../../interfaces';
import { ChartExample } from '../chart-example';

/** Reports the chosen bar, point or slice of every Chart type; the table button is hidden. */
@Component({
  selector: 'app-chart-click-examples',
  imports: [
    ChartExample,
    KuiBarChart,
    KuiDonutChart,
    KuiLineChart,
    KuiScatterChart,
    KuiText,
    TranslocoPipe,
  ],
  templateUrl: './chart-click-examples.html',
  styleUrl: './chart-click-examples.scss',
})
export class ChartClickExamples {
  readonly data = input.required<ChartCatalogueData>();

  protected readonly chosen = signal<KuiChartPointClick | null>(null);
}
