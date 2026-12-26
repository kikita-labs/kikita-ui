import { Component } from '@angular/core';

import { KuiButton, KuiPopover, KuiPopoverFor, KuiText } from '@kikita-labs/ui';

import { TranslocoPipe } from '@jsverse/transloco';

import { POPOVER_TALL_ITEMS, POPOVER_TALL_SIDES } from './constants';

/** Shows Popover content taller than the free space on each side of the trigger. */
@Component({
  selector: 'app-popover-tall-examples',
  imports: [KuiButton, KuiPopover, KuiPopoverFor, KuiText, TranslocoPipe],
  templateUrl: './popover-tall-examples.html',
  styleUrl: './popover-tall-examples.scss',
})
export class PopoverTallExamples {
  protected readonly sides = POPOVER_TALL_SIDES;
  protected readonly items = POPOVER_TALL_ITEMS;
}
