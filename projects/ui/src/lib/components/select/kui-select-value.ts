import type { OnDestroy } from '@angular/core';
import { Directive, inject, TemplateRef } from '@angular/core';

import { KUI_FIELD } from '../field/kui-field-host.token';

/** Template context exposed by `ng-template[kuiSelectValue]`. */
export interface KuiSelectValueContext<T = unknown> {
  /** Selected item passed as the implicit template value. */
  readonly $implicit: T;
  /** Selected item. */
  readonly item: T;
  /** Display label resolved by `kuiLabelFn`. */
  readonly label: string;
  /**
   * Removes the item from the value of a multiple select, or sets a single value to `null`. The
   * template of a single select takes no clicks; use `clearable` there.
   */
  readonly remove: () => void;
}

/**
 * Marks a custom selected-value template for `input[kuiSelect]`.
 *
 * The template is resolved through the nearest `kui-field`, so it can be declared
 * as a sibling of the native `input[kuiSelect]`. A multiple select renders it for each visible item
 * in place of the chip. A single select renders it over its text; the input keeps that text for
 * assistive technology, so the template there is visual only and must not hold controls.
 *
 * @example
 * ```html
 * <kui-field label="Roles">
 *   <input kuiSelect multiple />
 *   <ng-template kuiSelectValue let-item let-label="label" let-remove="remove">
 *     <span kuiChip>{{ label }} <button kuiChipRemove (click)="remove()"></button></span>
 *   </ng-template>
 * </kui-field>
 * ```
 */
@Directive({ selector: 'ng-template[kuiSelectValue]' })
export class KuiSelectValue<T = unknown> implements OnDestroy {
  /** Template reference consumed by `input[kuiSelect]`. */
  readonly templateRef = inject<TemplateRef<KuiSelectValueContext<T>>>(TemplateRef);

  private readonly field = inject(KUI_FIELD, { optional: true });

  constructor() {
    this.field?.setSelectValueTemplate(this.templateRef as TemplateRef<unknown>);
  }

  ngOnDestroy(): void {
    if (this.field?.selectValueTemplate() === this.templateRef) {
      this.field.setSelectValueTemplate(null);
    }
  }
}
