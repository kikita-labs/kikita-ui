import { Component, input } from '@angular/core';

import { KuiBarChart, KuiDonutChart, KuiLineChart, KuiScatterChart } from '@kikita-labs/ui';

import { TranslocoPipe } from '@jsverse/transloco';

import type { ChartCatalogueData } from '../../interfaces';
import { ChartExample } from '../chart-example';

/** Renders own chart heights, down to a row of 80 px, and fixed axis bounds with a step. */
@Component({
  selector: 'app-chart-height-examples',
  imports: [ChartExample, KuiBarChart, KuiDonutChart, KuiLineChart, KuiScatterChart, TranslocoPipe],
  templateUrl: './chart-height-examples.html',
  styleUrl: './chart-height-examples.scss',
})
export class ChartHeightExamples {
  readonly data = input.required<ChartCatalogueData>();

  protected readonly lineHeights = [80, 120, 160] as const;
  protected readonly donutHeights = [80, 160] as const;
}
