import { numberAttribute } from '@angular/core';

/**
 * Coerces the `height` input of a chart to a positive number of CSS pixels. Anything else gives
 * `undefined`, so the chart falls back to its `size`.
 */
export function optionalChartHeightAttribute(value: unknown): number | undefined {
  const height = numberAttribute(value, 0);

  return Number.isFinite(height) && height > 0 ? height : undefined;
}
