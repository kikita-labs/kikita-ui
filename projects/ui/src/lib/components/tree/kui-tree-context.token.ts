import type { Signal, TemplateRef } from '@angular/core';
import { InjectionToken } from '@angular/core';

import type { KuiTreeMode, KuiTreeNode } from './kui-tree-node.interface';
import type { KuiTreeNodeContentContext } from './kui-tree-node-content';

/** Aggregate checked state of a node, including the checkbox `indeterminate` case. */
export type KuiTreeCheckedState = 'true' | 'false' | 'mixed';

/** Shared context provided by KuiTree to recursive KuiTreeRow children. */
export interface KuiTreeContext {
  /** Effective mode: the `mode` input, then `defaults.tree.mode`, then `display`. */
  readonly effectiveMode: Signal<KuiTreeMode>;
  /** Template of the row content, from `ng-template[kuiTreeNodeContent]`. */
  readonly contentTemplate: Signal<TemplateRef<KuiTreeNodeContentContext> | undefined>;
  hasChildren(node: KuiTreeNode): boolean;
  childrenFor(node: KuiTreeNode): readonly KuiTreeNode[];
  isExpanded(id: string): boolean;
  isLoading(id: string): boolean;
  isSelected(id: string): boolean;
  isActive(id: string): boolean;
  checkedState(node: KuiTreeNode): KuiTreeCheckedState;
  onRowClick(node: KuiTreeNode): void;
  onToggleClick(node: KuiTreeNode, event: Event): void;
  onCheckboxClick(node: KuiTreeNode, event: Event): void;
  onKeydown(event: KeyboardEvent, node: KuiTreeNode): void;
}

/** Injection token used by tree nodes to access their parent tree's state and behavior. */
export const KUI_TREE_CONTEXT = new InjectionToken<KuiTreeContext>('KuiTreeContext');
