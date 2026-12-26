import { NgTemplateOutlet } from '@angular/common';
import type { TemplateRef } from '@angular/core';
import { booleanAttribute, Component, computed, input, ViewEncapsulation } from '@angular/core';

import type { KuiTooltipPlacement } from './kui-tooltip-placement.type';

/** @internal What a tooltip shows: text, or a template without interactive content. */
export type KuiTooltipContent = string | TemplateRef<void>;

/** @internal CDK overlay surface used by Kikita tooltip producers. */
@Component({
  selector: 'kui-tooltip-surface',
  imports: [NgTemplateOutlet],
  template: '<ng-container [ngTemplateOutlet]="template()" />{{ template() ? "" : content() }}',
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'kui-tooltip kui-tooltip--overlay',
    role: 'tooltip',
    '[attr.id]': 'tooltipId()',
    '[attr.data-kui-placement]': 'placement()',
    '[class.kui-tooltip--touch]': 'touchEnabled()',
    '[class.kui-tooltip--hoverable]': 'hoverable()',
  },
})
export class KuiTooltipSurface {
  /** Tooltip element id used by `aria-describedby`. */
  readonly tooltipId = input<string | null>(null);

  /** Text or template to show. */
  readonly content = input<KuiTooltipContent>('');

  /** Side of the trigger the tooltip is on: the preferred one, or the opposite when that has no room. */
  readonly placement = input<KuiTooltipPlacement>('top');

  /** @internal Allows an explicitly touch-enabled tooltip to render at mobile widths. */
  readonly touchEnabled = input(false, { transform: booleanAttribute });

  /** @internal Lets the pointer rest on the tooltip, as WCAG 1.4.13 asks for hover content. */
  readonly hoverable = input(false, { transform: booleanAttribute });

  protected readonly template = computed(() => {
    const content = this.content();
    return typeof content === 'string' ? null : content;
  });
}
