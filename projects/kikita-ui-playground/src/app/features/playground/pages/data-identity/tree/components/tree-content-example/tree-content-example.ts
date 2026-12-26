import { Component, input, signal } from '@angular/core';

import { KuiButton, KuiTree, KuiTreeNodeContent } from '@kikita-labs/ui';

import { TranslocoPipe } from '@jsverse/transloco';
import type { KuiTreeNode } from '@kikita-labs/ui';

/** Draws the tree rows with a template that holds a name, the level, and a button. */
@Component({
  selector: 'app-tree-content-example',
  imports: [KuiButton, KuiTree, KuiTreeNodeContent, TranslocoPipe],
  templateUrl: './tree-content-example.html',
  styleUrl: './tree-content-example.scss',
})
export class TreeContentExample {
  readonly data = input.required<readonly KuiTreeNode[]>();

  protected readonly expandedIds = signal<string[]>(['workspace']);
  protected readonly value = signal<string | null>(null);
  protected readonly pinned = signal('');
}
