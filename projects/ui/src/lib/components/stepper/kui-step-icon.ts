import { Directive, inject, TemplateRef } from '@angular/core';

import type { KuiStepState } from './kui-step';

/** Template context exposed by `ng-template[kuiStepIcon]`. */
export interface KuiStepIconContext {
  /** 0-based index of the step. */
  readonly $implicit: number;

  /** State of the step. The template is not drawn while it is `done` or `error`. */
  readonly state: KuiStepState;
}

/**
 * Marks an `<ng-template>` inside `kui-step` that is drawn in the circle in place of the step number.
 * A done step keeps the check and an errored one the cross, so the state never depends on color alone.
 * A compact stepper shows dots and ignores the template. Use a decorative icon: the label names the step.
 *
 * @example
 * ```html
 * <kui-step label="Payment">
 *   <ng-template kuiStepIcon><kui-icon name="card" size="sm" /></ng-template>
 * </kui-step>
 * ```
 */
@Directive({ selector: 'ng-template[kuiStepIcon]' })
export class KuiStepIcon {
  /** @internal Read by the step. */
  readonly templateRef = inject<TemplateRef<KuiStepIconContext>>(TemplateRef);

  /** Lets templates type-check `let-index` and `let-state` against {@link KuiStepIconContext}. */
  static ngTemplateContextGuard(
    _directive: KuiStepIcon,
    _context: unknown,
  ): _context is KuiStepIconContext {
    return true;
  }
}
