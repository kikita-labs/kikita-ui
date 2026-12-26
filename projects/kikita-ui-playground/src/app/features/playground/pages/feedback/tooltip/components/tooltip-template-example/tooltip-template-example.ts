import { Component } from '@angular/core';

import { KuiButton, KuiTooltip } from '@kikita-labs/ui';

import { TranslocoPipe } from '@jsverse/transloco';

/** Shows a tooltip with a template: bold text, keys, and a line break. */
@Component({
  selector: 'app-tooltip-template-example',
  imports: [KuiButton, KuiTooltip, TranslocoPipe],
  templateUrl: './tooltip-template-example.html',
})
export class TooltipTemplateExample {}
