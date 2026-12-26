import { Directive, inject, TemplateRef } from '@angular/core';

import type { KuiTreeNode } from './kui-tree-node.interface';

/** Template context exposed by `ng-template[kuiTreeNodeContent]`. */
export interface KuiTreeNodeContentContext {
  /** The node of the row. */
  readonly $implicit: KuiTreeNode;

  /** 1-based depth of the node. */
  readonly level: number;

  /** Whether the children of the node are shown. */
  readonly expanded: boolean;
}

/**
 * Marks an `<ng-template>` inside `kui-tree` that draws the content of every row in place of the
 * built-in icon and label. The toggle, the checkbox, the indent and the ARIA state stay. The label of
 * the node is still used for type-ahead and for the name of the checkbox.
 *
 * Clicks and key presses on a control inside the template, such as a button or a link, do not act on
 * the row.
 *
 * @example
 * ```html
 * <kui-tree [data]="nodes">
 *   <ng-template kuiTreeNodeContent let-node>
 *     <kui-icon [name]="iconOf(node)" />
 *     {{ node.label }}
 *   </ng-template>
 * </kui-tree>
 * ```
 */
@Directive({ selector: 'ng-template[kuiTreeNodeContent]' })
export class KuiTreeNodeContent {
  /** @internal Read by the tree. */
  readonly templateRef = inject<TemplateRef<KuiTreeNodeContentContext>>(TemplateRef);

  /** Lets templates type-check `let-node` and the other variables against {@link KuiTreeNodeContentContext}. */
  static ngTemplateContextGuard(
    _directive: KuiTreeNodeContent,
    _context: unknown,
  ): _context is KuiTreeNodeContentContext {
    return true;
  }
}
