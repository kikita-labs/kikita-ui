import type { ComponentRef } from '@angular/core';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  Renderer2,
  signal,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';

import type { KuiSplitterMessages } from '../../i18n/kui-messages.interface';
import { KuiDefaults } from '../../providers/kui-defaults';
import type { KuiSplitterCollapseTarget, KuiSplitterContext } from './kui-splitter-context.token';
import { KUI_SPLITTER_CONTEXT } from './kui-splitter-context.token';
import { KuiSplitterGutter } from './kui-splitter-gutter';
import type { KuiSplitterOrientation } from './kui-splitter-orientation.type';
import { KuiSplitterPane } from './kui-splitter-pane';

const ARROW_STEP = 2;
const ARROW_STEP_LARGE = 10;
/** Sizes this close, in percent, are the same size after floating point arithmetic. */
const SIZE_TOLERANCE = 0.01;

/**
 * Resizable layout with two or more projected panes and generated adjacent gutters.
 * Pointer and keyboard resizing follow the ARIA Window Splitter pattern. Pane
 * percentages account for gutter width within this splitter's immediate container.
 * Gutters are inserted only afterNextRender: earlier insertion changes the server
 * DOM shape before hydration and causes NG0500. Pane sizing runs on both platforms.
 * Custom projected thumbs are unsupported. See docs/splitter.md.
 *
 * @example
 * ```html
 * <kui-splitter orientation="horizontal" (sizesChange)="onResize($event)">
 *   <kui-splitter-pane size="30" [minSize]="15" [collapsible]="true">
 *     <app-file-tree />
 *   </kui-splitter-pane>
 *   <kui-splitter-pane size="70" [minSize]="30">
 *     <app-editor />
 *   </kui-splitter-pane>
 * </kui-splitter>
 * ```
 */
@Component({
  selector: 'kui-splitter',
  template: `<ng-content />`,
  host: {
    class: 'kui-splitter',
    '[attr.data-kui-orientation]': 'effectiveOrientation()',
    '[attr.data-kui-disabled]': 'disabled() ? "" : null',
  },
  providers: [
    {
      provide: KUI_SPLITTER_CONTEXT,
      useFactory: () => inject(KuiSplitter),
    },
  ],
  encapsulation: ViewEncapsulation.None,
})
/** Multi-pane resizable layout. See the class-level example above. */
export class KuiSplitter implements KuiSplitterContext {
  /** Panel layout direction. Defaults to `defaults.splitter.orientation`, then `horizontal`. */
  readonly orientation = input<KuiSplitterOrientation | undefined>();

  private readonly splitterDefaults = inject(KuiDefaults).get('splitter');

  /** @internal Orientation after the local input and defaults, read by the gutters through the context. */
  readonly effectiveOrientation = computed(
    () => this.orientation() ?? this.splitterDefaults()?.orientation ?? 'horizontal',
  );

  /** Per-instance text overrides; they win over the scoped and root messages. */
  readonly messages = input<Partial<KuiSplitterMessages> | undefined>();

  /** Disables every gutter: removed from tab order and ignores drag. Defaults to `false`. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Emits the full sizes array (percentages) on every resize, also when Escape restores the sizes from before a drag. */
  readonly sizesChange = output<readonly number[]>();

  readonly panes = contentChildren(KuiSplitterPane);

  private readonly viewContainerRef = inject(ViewContainerRef);
  private readonly renderer = inject(Renderer2);
  private readonly hostRef = inject<ElementRef<HTMLElement>>(ElementRef);
  /**
   * `inject(ViewContainerRef)` in a component constructor anchors on the component's own position
   * in its *parent's* view, not inside its own element injector -- creating the gutter through it
   * without an explicit injector would build the gutter's injector chain from the splitter's
   * parent, never seeing `KUI_SPLITTER_CONTEXT` from this component's own `providers`. Passing this
   * (this component's own local injector) to `createComponent` fixes that.
   */
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);

  readonly sizes = signal<readonly number[]>([]);
  readonly draggingIndex = signal<number | null>(null);

  private gutterRefs: ComponentRef<KuiSplitterGutter>[] = [];
  private lastSizesPaneCount = -1;
  private lastGutterPaneCount = -1;
  private canManageGutters = false;
  /** The size of each edge pane before it was collapsed. */
  private readonly openSizes = new Map<number, number>();
  private dragStartSizes: readonly number[] = [];
  private dragStartClientPos = 0;
  private dragAvailablePx = 0;

  constructor() {
    // Runs on both server and client so panes have correct flex-basis before hydration -- see the
    // class-level doc comment for why gutter creation itself is deferred separately below.
    effect(() => {
      const panes = this.panes();
      if (panes.length === this.lastSizesPaneCount) return;
      this.lastSizesPaneCount = panes.length;
      this.openSizes.clear();
      this.sizes.set(this.computeInitialSizes(panes));
    });

    afterNextRender(() => {
      this.canManageGutters = true;
      this.syncGutters(this.panes());
    });

    effect(() => {
      const panes = this.panes();
      if (!this.canManageGutters || panes.length === this.lastGutterPaneCount) return;
      this.syncGutters(panes);
    });

    effect(() => {
      const sizes = this.sizes();
      const panes = this.panes();
      const gutterCount = Math.max(0, panes.length - 1);

      panes.forEach((pane, i) => {
        const size = sizes[i] ?? 0;
        const basis = `calc((100% - ${gutterCount} * var(--_kui-splitter-gutter-size)) * ${size / 100})`;
        const el = pane.elementRef.nativeElement;
        this.renderer.setStyle(el, 'flex-basis', basis);
        this.renderer.setStyle(el, 'flex-grow', '0');
        this.renderer.setStyle(el, 'flex-shrink', '0');
      });
    });

    this.destroyRef.onDestroy(() => this.destroyGutters());
  }

  private syncGutters(panes: readonly KuiSplitterPane[]): void {
    this.lastGutterPaneCount = panes.length;
    this.rebuildGutters(panes);
  }

  sizeOf(paneIndex: number): number {
    return this.sizes()[paneIndex] ?? 0;
  }

  minSizeOf(paneIndex: number): number {
    return this.panes()[paneIndex]?.effectiveMinSize() ?? 0;
  }

  collapseTargetFor(gutterIndex: number): KuiSplitterCollapseTarget {
    const panes = this.panes();
    if (panes.length < 2) return null;
    if (gutterIndex === 0 && panes[0]?.collapsible()) return 'before';
    if (gutterIndex === panes.length - 2 && panes[panes.length - 1]?.collapsible()) return 'after';
    return null;
  }

  /** A collapsible edge pane counts as collapsed whenever it is at its minimum, however it got there. */
  isPaneCollapsed(paneIndex: number): boolean {
    return (
      this.canCollapse(paneIndex) &&
      this.sizeOf(paneIndex) <= this.minSizeOf(paneIndex) + SIZE_TOLERANCE
    );
  }

  toggleCollapse(paneIndex: number): void {
    if (!this.canCollapse(paneIndex)) return;

    if (!this.isPaneCollapsed(paneIndex)) {
      this.rememberOpenSizes();
      this.resizePaneTo(paneIndex, this.minSizeOf(paneIndex));
      return;
    }

    const panes = this.panes();
    const initial = this.computeInitialSizes(panes)[paneIndex] ?? 0;
    const fallback = initial > this.minSizeOf(paneIndex) ? initial : 100 / panes.length;
    this.resizePaneTo(paneIndex, this.openSizes.get(paneIndex) ?? fallback);
  }

  private canCollapse(paneIndex: number): boolean {
    const panes = this.panes();

    return (
      panes.length > 1 &&
      (paneIndex === 0 || paneIndex === panes.length - 1) &&
      Boolean(panes[paneIndex]?.collapsible())
    );
  }

  private resizePaneTo(paneIndex: number, size: number): void {
    if (paneIndex === 0) this.resizeAdjacentPair(0, size - this.sizeOf(0));
    else this.resizeAdjacentPair(paneIndex - 1, this.sizeOf(paneIndex) - size);
  }

  /** Keeps the sizes to expand to, before an action that can collapse a pane in one go. */
  private rememberOpenSizes(): void {
    for (const index of [0, this.panes().length - 1]) {
      if (!this.isPaneCollapsed(index)) this.openSizes.set(index, this.sizeOf(index));
    }
  }

  onGutterPointerDown(gutterIndex: number, event: PointerEvent): void {
    if (this.disabled()) return;

    this.rememberOpenSizes();
    this.dragStartSizes = [...this.sizes()];
    this.dragStartClientPos =
      this.effectiveOrientation() === 'horizontal' ? event.clientX : event.clientY;
    this.dragAvailablePx = this.measureAvailablePx();
    this.draggingIndex.set(gutterIndex);
  }

  onGutterPointerMove(gutterIndex: number, event: PointerEvent): void {
    if (this.draggingIndex() !== gutterIndex || this.dragAvailablePx <= 0) return;

    const pos = this.effectiveOrientation() === 'horizontal' ? event.clientX : event.clientY;
    const deltaPx = pos - this.dragStartClientPos;
    const deltaPercent = (deltaPx / this.dragAvailablePx) * 100;
    this.applyDeltaFromDragStart(gutterIndex, deltaPercent);
  }

  onGutterPointerUp(gutterIndex: number): void {
    if (this.draggingIndex() !== gutterIndex) return;
    this.draggingIndex.set(null);
  }

  onGutterKeyDown(gutterIndex: number, event: KeyboardEvent): void {
    if (this.disabled()) return;

    const vertical = this.effectiveOrientation() === 'vertical';
    const decreaseKey = vertical ? 'ArrowUp' : 'ArrowLeft';
    const increaseKey = vertical ? 'ArrowDown' : 'ArrowRight';
    const step = event.shiftKey ? ARROW_STEP_LARGE : ARROW_STEP;
    const rightIndex = gutterIndex + 1;

    switch (event.key) {
      case decreaseKey:
        event.preventDefault();
        this.resizeAdjacentPair(gutterIndex, -step);
        break;
      case increaseKey:
        event.preventDefault();
        this.resizeAdjacentPair(gutterIndex, step);
        break;
      case 'Home':
        event.preventDefault();
        this.rememberOpenSizes();
        this.resizeAdjacentPair(
          gutterIndex,
          this.minSizeOf(gutterIndex) - this.sizeOf(gutterIndex),
        );
        break;
      case 'End':
        event.preventDefault();
        this.rememberOpenSizes();
        this.resizeAdjacentPair(gutterIndex, this.sizeOf(rightIndex) - this.minSizeOf(rightIndex));
        break;
      case 'Enter': {
        event.preventDefault();
        const target = this.collapseTargetFor(gutterIndex);
        if (target === 'before') this.toggleCollapse(gutterIndex);
        else if (target === 'after') this.toggleCollapse(rightIndex);
        break;
      }
      case 'Escape':
        if (this.draggingIndex() === gutterIndex) {
          event.preventDefault();
          this.setSizes([...this.dragStartSizes]);
          this.draggingIndex.set(null);
        }
        break;
    }
  }

  private applyDeltaFromDragStart(gutterIndex: number, deltaPercent: number): void {
    const start = this.dragStartSizes;
    const left = gutterIndex;
    const right = gutterIndex + 1;
    if (start[left] === undefined || start[right] === undefined) return;

    const leftMin = this.minSizeOf(left);
    const rightMin = this.minSizeOf(right);
    const delta = Math.min(Math.max(deltaPercent, leftMin - start[left]), start[right] - rightMin);

    const sizes = [...this.sizes()];
    sizes[left] = start[left] + delta;
    sizes[right] = start[right] - delta;
    this.setSizes(sizes);
  }

  private resizeAdjacentPair(gutterIndex: number, requestedDelta: number): void {
    const current = this.sizes();
    const left = gutterIndex;
    const right = gutterIndex + 1;
    if (current[left] === undefined || current[right] === undefined) return;

    const leftMin = this.minSizeOf(left);
    const rightMin = this.minSizeOf(right);
    const delta = Math.min(
      Math.max(requestedDelta, leftMin - current[left]),
      current[right] - rightMin,
    );
    if (delta === 0) return;

    const sizes = [...current];
    sizes[left] += delta;
    sizes[right] -= delta;
    this.setSizes(sizes);
  }

  private setSizes(sizes: readonly number[]): void {
    this.sizes.set(sizes);
    this.sizesChange.emit(sizes);
  }

  private computeInitialSizes(panes: readonly KuiSplitterPane[]): number[] {
    const explicit = panes.map((p) => p.size());
    const explicitSum = explicit.reduce((sum: number, v) => sum + (v ?? 0), 0);
    const autoCount = explicit.filter((v) => v === undefined).length;
    // Nothing is left to share, or nobody to take the rest: keep the proportions and fill the splitter.
    if (explicitSum > 100 || (autoCount === 0 && explicitSum > 0)) {
      return explicit.map((v) => ((v ?? 0) * 100) / explicitSum);
    }
    if (autoCount === 0) return explicit.map(() => 100 / explicit.length);

    const remaining = 100 - explicitSum;
    const autoShare = remaining / autoCount;
    return explicit.map((v) => v ?? autoShare);
  }

  private measureAvailablePx(): number {
    const hostEl = this.hostRef.nativeElement;
    const horizontal = this.effectiveOrientation() === 'horizontal';
    const total = horizontal ? hostEl.clientWidth : hostEl.clientHeight;
    const gutterPx = this.gutterRefs.reduce((sum, ref) => {
      const gutter = ref.location.nativeElement as HTMLElement;

      return sum + (horizontal ? gutter.offsetWidth : gutter.offsetHeight);
    }, 0);

    return total - gutterPx;
  }

  private rebuildGutters(panes: readonly KuiSplitterPane[]): void {
    this.destroyGutters();

    const hostEl = this.hostRef.nativeElement;
    for (let i = 0; i < panes.length - 1; i++) {
      const ref = this.viewContainerRef.createComponent(KuiSplitterGutter, {
        injector: this.injector,
      });
      ref.setInput('index', i);
      ref.changeDetectorRef.detectChanges();
      this.renderer.insertBefore(
        hostEl,
        ref.location.nativeElement,
        panes[i + 1].elementRef.nativeElement,
      );
      this.gutterRefs.push(ref);
    }
  }

  private destroyGutters(): void {
    this.gutterRefs.forEach((ref) => ref.destroy());
    this.gutterRefs = [];
  }
}
