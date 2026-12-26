import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  signal,
  ViewEncapsulation,
} from '@angular/core';

import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import { KuiDefaults } from '../../providers/kui-defaults';
import { injectKuiRootSizeDefault } from '../../providers/kui-defaults.util';
import type { KuiSize } from '../../types';
import type { KuiTreeCheckedState, KuiTreeContext } from './kui-tree-context.token';
import { KUI_TREE_CONTEXT } from './kui-tree-context.token';
import type { KuiTreeLoadError, KuiTreeMode, KuiTreeNode } from './kui-tree-node.interface';
import { KuiTreeNodeContent } from './kui-tree-node-content';
import { KuiTreeRow } from './kui-tree-row';

interface KuiTreeFlatEntry {
  readonly id: string;
  readonly label: string;
}

interface KuiTreeIndex {
  readonly flat: readonly KuiTreeFlatEntry[];
  readonly parents: ReadonlyMap<string, string | null>;
}

/**
 * Hierarchical navigation/selection list with expandable nodes.
 *
 * Supports `display` mode (single-selection navigation; click or Enter selects
 * a node) and `checkable` mode (a checkbox per node with indeterminate
 * cascading), lazy-loaded children via `loadChildren`, and roving-tabindex
 * keyboard navigation (arrow keys, Home/End, type-ahead).
 *
 * @example
 * ```html
 * <kui-tree ariaLabel="Project explorer" [data]="nodes" [(value)]="selectedId" />
 * ```
 */
@Component({
  selector: 'kui-tree',
  imports: [KuiTreeRow],
  template: `
    @for (root of data(); track root.id) {
      <kui-tree-node [node]="root" [level]="1" [setSize]="$count" [posInset]="$index + 1" />
    }
  `,
  host: {
    class: 'kui-tree-container',
    role: 'tree',
    '[attr.aria-label]': 'effectiveAriaLabel()',
    '[attr.aria-multiselectable]': "effectiveMode() === 'checkable' ? 'true' : null",
    '[attr.data-kui-size]': 'effectiveSize()',
    '[attr.data-kui-mobile]': "mobile() ? '' : null",
  },
  providers: [{ provide: KUI_TREE_CONTEXT, useFactory: () => inject(KuiTree) }],
  encapsulation: ViewEncapsulation.None,
})
/** Renders hierarchical data with roving focus, selection, and optional checkbox state. */
export class KuiTree implements KuiTreeContext {
  /** Selection/toggle behavior. Defaults to `defaults.tree.mode`, then `display`. */
  readonly mode = input<KuiTreeMode | undefined>();

  /** Row height and text size. Defaults to `defaults.tree.size`, then the root size, then `md`. */
  readonly size = input<KuiSize | undefined>();

  /** Root nodes of the tree. */
  readonly data = input<readonly KuiTreeNode[]>([]);

  /** Accessible name for the `role="tree"` container. Defaults to the `tree.label` message. */
  readonly ariaLabel = input<string | undefined>();

  private readonly messages = injectKuiMessages('tree');

  protected readonly effectiveAriaLabel = computed(() => this.ariaLabel() ?? this.messages().label);

  /** Enlarges the toggle tap target to 44px for touch/mobile layouts. */
  readonly mobile = input(false, { transform: booleanAttribute });

  /** Controlled id of the selected node (`display` mode). Supports two-way binding. */
  readonly value = model<string | null>(null);

  /**
   * Controlled id of the selected node (`display` mode).
   *
   * @deprecated Use `value` instead. Kept in sync with `value` for markup written before this was
   * renamed; planned for removal in 3.0.
   */
  readonly selected = model<string | null>(null);

  /** Controlled set of checked node ids (`checkable` mode). Supports two-way binding. */
  readonly checkedIds = model<string[]>([]);

  /** Controlled set of expanded node ids. Supports two-way binding. */
  readonly expandedIds = model<string[]>([]);

  /** Lazily loads children for a `lazy` node the first time it's expanded. */
  readonly loadChildren = input<
    ((node: KuiTreeNode) => Promise<readonly KuiTreeNode[]>) | undefined
  >();

  /**
   * Emitted when `loadChildren` fails. The node stays collapsed, so expanding it again retries.
   */
  readonly loadError = output<KuiTreeLoadError>();

  private readonly nodeContent = contentChild(KuiTreeNodeContent);

  /** @internal */
  readonly contentTemplate = computed(() => this.nodeContent()?.templateRef);

  private readonly hostEl = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly rootDefaultSize = injectKuiRootSizeDefault();
  private readonly treeDefaults = inject(KuiDefaults).get('tree');

  private readonly loadedChildren = signal<ReadonlyMap<string, readonly KuiTreeNode[]>>(new Map());
  private readonly loadingIds = signal<ReadonlySet<string>>(new Set());
  private readonly focusedId = signal<string | null>(null);
  private valueEffectSeeded = false;
  private selectedEffectSeeded = false;

  private readonly index = computed<KuiTreeIndex>(() => {
    const flat: KuiTreeFlatEntry[] = [];
    const parents = new Map<string, string | null>();

    const walk = (nodes: readonly KuiTreeNode[], parentId: string | null): void => {
      for (const node of nodes) {
        flat.push({ id: node.id, label: node.label });
        parents.set(node.id, parentId);
        if (this.isExpanded(node.id) && this.hasChildren(node)) {
          walk(this.childrenFor(node), node.id);
        }
      }
    };
    walk(this.data(), null);

    return { flat, parents };
  });

  private readonly activeId = computed(() => this.focusedId() ?? this.index().flat[0]?.id ?? null);

  protected readonly effectiveSize = computed(
    () => this.size() ?? this.treeDefaults()?.size ?? this.rootDefaultSize() ?? 'md',
  );

  /** @internal */
  readonly effectiveMode = computed(() => this.mode() ?? this.treeDefaults()?.mode ?? 'display');

  constructor() {
    /**
     * Legacy markup binds only `[selected]`; new markup binds only `[(value)]`. Model inputs
     * aren't applied until after the constructor runs, so their real initial values are only
     * observable once these effects first execute -- seed whichever model is still at its `null`
     * default from the other's real initial value on that first run, before falling through to
     * the ordinary bidirectional sync below. Otherwise the two effects would each see a real value
     * on one side and the unset default on the other and clobber it back to `null` (see the same
     * fix in `kui-segmented`).
     */
    effect(() => {
      const v = this.value();

      if (!this.valueEffectSeeded) {
        this.valueEffectSeeded = true;
        if (!v && this.selected()) this.value.set(this.selected());
        return;
      }

      if (this.selected() !== v) this.selected.set(v);
    });

    effect(() => {
      const s = this.selected();

      if (!this.selectedEffectSeeded) {
        this.selectedEffectSeeded = true;
        if (!s && this.value()) this.selected.set(this.value());
        return;
      }

      if (this.value() !== s) this.value.set(s);
    });
  }

  /**
   * Forgets the children `loadChildren` returned for a node and collapses it, so that the next expand
   * loads them again. Without an id every loaded node is reset.
   */
  resetChildren(id?: string): void {
    const loaded = new Map(this.loadedChildren());
    const reset = id === undefined ? [...loaded.keys()] : [id];

    for (const key of reset) loaded.delete(key);
    this.loadedChildren.set(loaded);
    this.expandedIds.set(this.expandedIds().filter((key) => !reset.includes(key)));
  }

  hasChildren(node: KuiTreeNode): boolean {
    if (node.lazy && !this.isLoaded(node.id)) return true;
    return this.childrenFor(node).length > 0;
  }

  childrenFor(node: KuiTreeNode): readonly KuiTreeNode[] {
    return this.loadedChildren().get(node.id) ?? node.children ?? [];
  }

  isExpanded(id: string): boolean {
    return this.expandedIds().includes(id);
  }

  isLoading(id: string): boolean {
    return this.loadingIds().has(id);
  }

  isSelected(id: string): boolean {
    return this.effectiveMode() === 'display' && this.value() === id;
  }

  isActive(id: string): boolean {
    return this.activeId() === id;
  }

  checkedState(node: KuiTreeNode): KuiTreeCheckedState {
    const kids = this.childrenFor(node);
    if (!kids.length) {
      return this.checkedIds().includes(node.id) ? 'true' : 'false';
    }
    const states = kids.map((child) => this.checkedState(child));
    if (states.every((s) => s === 'true')) return 'true';
    if (states.every((s) => s === 'false')) return 'false';
    return 'mixed';
  }

  onRowClick(node: KuiTreeNode): void {
    if (node.disabled) return;
    this.focusedId.set(node.id);
    if (this.effectiveMode() === 'display') {
      this.value.set(node.id);
    } else {
      this.toggleCheck(node);
    }
  }

  onToggleClick(node: KuiTreeNode, event: Event): void {
    event.stopPropagation();
    this.expandOrLoad(node);
  }

  onCheckboxClick(node: KuiTreeNode, event: Event): void {
    event.stopPropagation();
    if (node.disabled) return;
    this.toggleCheck(node);
  }

  onKeydown(event: KeyboardEvent, node: KuiTreeNode): void {
    const { flat, parents } = this.index();
    const idx = flat.findIndex((entry) => entry.id === node.id);
    if (idx === -1) return;

    const expanded = this.isExpanded(node.id);
    const hasKids = this.hasChildren(node);

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusAt(Math.min(idx + 1, flat.length - 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusAt(Math.max(idx - 1, 0));
        break;
      case 'Home':
        event.preventDefault();
        this.focusAt(0);
        break;
      case 'End':
        event.preventDefault();
        this.focusAt(flat.length - 1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (hasKids) {
          if (expanded) this.focusAt(idx + 1);
          else this.expandOrLoad(node);
        }
        break;
      case 'ArrowLeft': {
        event.preventDefault();
        if (hasKids && expanded && !node.disabled) {
          this.collapse(node.id);
        } else {
          const parentId = parents.get(node.id) ?? null;
          const parentIdx = parentId ? flat.findIndex((entry) => entry.id === parentId) : -1;
          if (parentIdx !== -1) this.focusAt(parentIdx);
        }
        break;
      }
      case 'Enter':
        if (this.effectiveMode() === 'display' && !node.disabled) this.value.set(node.id);
        break;
      case ' ':
        event.preventDefault();
        if (node.disabled) break;
        if (this.effectiveMode() === 'checkable') this.toggleCheck(node);
        else if (hasKids) this.expandOrLoad(node);
        break;
      default:
        if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
          this.typeahead(event.key, idx);
        }
    }
  }

  private expandOrLoad(node: KuiTreeNode): void {
    if (node.disabled) return;
    if (node.lazy && !this.isLoaded(node.id)) {
      void this.loadNode(node);
      return;
    }
    this.isExpanded(node.id) ? this.collapse(node.id) : this.expand(node.id);
  }

  private expand(id: string): void {
    if (this.isExpanded(id)) return;
    this.expandedIds.set([...this.expandedIds(), id]);
  }

  private collapse(id: string): void {
    this.expandedIds.set(this.expandedIds().filter((x) => x !== id));
  }

  private isLoaded(id: string): boolean {
    return this.loadedChildren().has(id);
  }

  private async loadNode(node: KuiTreeNode): Promise<void> {
    const fn = this.loadChildren();
    if (!fn || this.isLoading(node.id) || this.isLoaded(node.id)) return;

    this.loadingIds.set(new Set(this.loadingIds()).add(node.id));
    try {
      const children = await fn(node);
      const nextLoaded = new Map(this.loadedChildren());
      nextLoaded.set(node.id, children);
      this.loadedChildren.set(nextLoaded);
      // Checking a node checks everything under it, also what arrives later.
      if (this.checkedIds().includes(node.id)) this.setChecked(node, true);
      this.expand(node.id);
    } catch (error: unknown) {
      this.collapse(node.id);
      this.loadError.emit({ node, error });
    } finally {
      const nextLoading = new Set(this.loadingIds());
      nextLoading.delete(node.id);
      this.loadingIds.set(nextLoading);
    }
  }

  private toggleCheck(node: KuiTreeNode): void {
    if (node.disabled) return;
    this.setChecked(node, !this.isEveryEnabledChecked(node));
  }

  /** Checks or unchecks a node with every enabled descendant. */
  private setChecked(node: KuiTreeNode, nextChecked: boolean): void {
    const ids = new Set(this.checkedIds());

    const cascade = (n: KuiTreeNode): void => {
      if (!n.disabled) {
        nextChecked ? ids.add(n.id) : ids.delete(n.id);
      }
      for (const child of this.childrenFor(n)) cascade(child);
    };
    cascade(node);

    this.checkedIds.set([...ids]);
  }

  /**
   * Whether every leaf that can change is checked. A disabled leaf keeps its own state, so it must
   * not stop its parent from being unchecked. Without such a leaf the shown state decides.
   */
  private isEveryEnabledChecked(node: KuiTreeNode): boolean {
    const leaves: KuiTreeNode[] = [];
    const collect = (current: KuiTreeNode): void => {
      const children = this.childrenFor(current);
      if (children.length > 0) children.forEach(collect);
      else if (!current.disabled) leaves.push(current);
    };
    collect(node);

    return leaves.length > 0
      ? leaves.every((leaf) => this.checkedIds().includes(leaf.id))
      : this.checkedState(node) === 'true';
  }

  private focusAt(position: number): void {
    const entry = this.index().flat[position];
    if (!entry) return;
    this.focusedId.set(entry.id);
    this.focusRow(entry.id);
  }

  private typeahead(letter: string, fromIndex: number): void {
    const { flat } = this.index();
    const target = letter.toLowerCase();
    for (let step = 1; step <= flat.length; step++) {
      const i = (fromIndex + step) % flat.length;
      if (flat[i].label.toLowerCase().startsWith(target)) {
        this.focusAt(i);
        return;
      }
    }
  }

  private focusRow(id: string): void {
    const candidates = this.hostEl.nativeElement.querySelectorAll<HTMLElement>('[data-node-id]');
    for (const candidate of candidates) {
      if (candidate.dataset['nodeId'] === id) {
        candidate.focus();
        return;
      }
    }
  }
}
