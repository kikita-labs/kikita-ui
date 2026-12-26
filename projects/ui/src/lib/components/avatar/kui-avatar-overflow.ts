import { Directive, inject, TemplateRef } from '@angular/core';

import type { KuiAvatarItem } from './kui-avatar-item.interface';

/** Template context exposed by `ng-template[kuiAvatarOverflow]`. */
export interface KuiAvatarOverflowContext {
  /** How many avatars are hidden. */
  readonly $implicit: number;

  /** The hidden avatars, in their order in the group. */
  readonly avatars: readonly KuiAvatarItem[];
}

/**
 * Marks an `<ng-template>` inside `kui-avatar-group` that draws the content of the overflow circle, for
 * example a button that opens the list of the hidden people. A `button` or a link that is the root of the
 * template fills the circle and shows the focus ring. The circle has no name of its own then, so name the
 * button, starting with the text it shows.
 *
 * @example
 * ```html
 * <kui-avatar-group [avatars]="members">
 *   <ng-template kuiAvatarOverflow let-count>
 *     <button type="button" [kuiPopoverFor]="rest" [attr.aria-label]="'+' + count + ' more people'">
 *       +{{ count }}
 *     </button>
 *   </ng-template>
 * </kui-avatar-group>
 * ```
 */
@Directive({ selector: 'ng-template[kuiAvatarOverflow]' })
export class KuiAvatarOverflow {
  /** @internal Read by `kui-avatar-group`. */
  readonly templateRef = inject<TemplateRef<KuiAvatarOverflowContext>>(TemplateRef);

  /** Lets templates type-check `let-count` and `let-avatars` against {@link KuiAvatarOverflowContext}. */
  static ngTemplateContextGuard(
    _directive: KuiAvatarOverflow,
    _context: unknown,
  ): _context is KuiAvatarOverflowContext {
    return true;
  }
}
