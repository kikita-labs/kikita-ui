import { Component, input, ViewEncapsulation } from '@angular/core';

import { kuiNextId } from '../../utils/kui-id.util';

/**
 * Groups projected options of a `kui-dropdown` under a visible label.
 *
 * Keyboard navigation and typeahead run through the options of every group, so the label only
 * structures the list. Hide a group without options with `@if`.
 *
 * @example
 * ```html
 * <kui-dropdown>
 *   <div kuiOptionGroup label="Frontend">
 *     <div kuiOption value="ng">Angular</div>
 *   </div>
 * </kui-dropdown>
 * ```
 */
@Component({
  selector: '[kuiOptionGroup]',
  template: `
    <div class="kui-listbox-group-label" role="presentation" [id]="labelId">{{ label() }}</div>
    <ng-content />
  `,
  host: {
    role: 'group',
    '[attr.aria-labelledby]': 'labelId',
  },
  encapsulation: ViewEncapsulation.None,
})
export class KuiOptionGroup {
  /** Visible label of the group, which is also its accessible name. */
  readonly label = input.required<string>();

  protected readonly labelId = kuiNextId('kui-option-group');
}
