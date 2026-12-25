import type { AfterViewInit, OnDestroy } from '@angular/core';
import {
  booleanAttribute,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  Renderer2,
  signal,
  untracked,
} from '@angular/core';

import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import { KUI_TABLE_CTX } from './kui-table';

@Directive({
  selector: 'th[kuiTh]',
  host: {
    class: 'kui-th',
    '[class.kui-th--sticky]': 'sticky()',
    '[class.kui-th--sortable]': '!!sortKey()',
    '[class.kui-th--sort-asc]': 'sortDir() === "asc"',
    '[class.kui-th--sort-desc]': 'sortDir() === "desc"',
    '[attr.aria-sort]': 'ariaSort()',
  },
})
/** Applies Kikita UI header-cell behavior and optional sort state to a table header. */
export class KuiTh<T = unknown> implements AfterViewInit, OnDestroy {
  private readonly table = inject(KUI_TABLE_CTX, { optional: true });
  private readonly el = inject<ElementRef<HTMLTableCellElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly t = injectKuiMessages('table', () => this.table?.messages());

  /** Makes the column sortable: the property of the row to sort by, and the key of the sort state. */
  readonly sortKey = input<string | undefined>(undefined);
  /** Orders two rows in ascending order. Replaces the default comparison of the `sortKey` values. */
  readonly comparator = input<((a: T, b: T) => number) | undefined>(undefined);
  /** Pins the header cell to the inline start while the table scrolls sideways. */
  readonly sticky = input(false, { transform: booleanAttribute });

  protected readonly sortDir = computed(() => {
    const state = this.table?.sortState();
    if (!state || state.key !== this.sortKey()) return null;
    return state.direction;
  });

  protected readonly ariaSort = computed(() => {
    const dir = this.sortDir();

    if (dir === 'asc') return 'ascending';
    if (dir === 'desc') return 'descending';

    return this.sortKey() ? 'none' : null;
  });

  private readonly sortButtonLabel = computed(() => {
    const dir = this.sortDir();
    const label = this.sortColumnLabel();
    const t = this.t();
    if (dir === 'asc') return t.sortDescending({ label });
    if (dir === 'desc') return t.clearSort({ label });
    return t.sortAscending({ label });
  });

  private readonly sortColumnLabel = signal('column');
  private sortButton: HTMLButtonElement | null = null;
  private removeSortListener: (() => void) | null = null;

  constructor() {
    // Registered up front: a sort set through `kuiTable [sort]` needs it before any click.
    effect(() => {
      const key = this.sortKey();
      const comparator = this.comparator();
      if (key && comparator) {
        untracked(() => this.table?.registerComparator(key, comparator as never));
      }
    });

    effect(() => {
      const label = this.sortButtonLabel();
      if (this.sortButton) {
        this.renderer.setAttribute(this.sortButton, 'aria-label', label);
      }
    });
  }

  private ensureSortButton(): void {
    if (this.sortButton) return;

    const host = this.el.nativeElement;
    // A hydrated client instance re-runs ngAfterViewInit on the same DOM node a server-side
    // instance already wrapped; reuse that button instead of nesting a second one inside it.
    const existingButton = Array.from(host.children).find(
      (child): child is HTMLButtonElement =>
        child instanceof HTMLButtonElement && child.classList.contains('kui-th__sort-button'),
    );

    if (existingButton) {
      this.sortColumnLabel.set(existingButton.textContent?.trim() || this.sortKey() || 'column');
      this.removeSortListener = this.renderer.listen(existingButton, 'click', () => this.onSort());
      this.sortButton = existingButton;
      return;
    }

    const button = this.renderer.createElement('button') as HTMLButtonElement;
    this.renderer.setAttribute(button, 'type', 'button');
    this.renderer.addClass(button, 'kui-th__sort-button');

    Array.from(host.childNodes).forEach((node) => this.renderer.appendChild(button, node));
    this.sortColumnLabel.set(button.textContent?.trim() || this.sortKey() || 'column');
    this.renderer.appendChild(host, button);
    this.removeSortListener = this.renderer.listen(button, 'click', () => this.onSort());
    this.sortButton = button;
  }

  ngAfterViewInit(): void {
    if (!this.sortKey()) return;
    this.ensureSortButton();
    if (this.sortButton) {
      this.renderer.setAttribute(this.sortButton, 'aria-label', this.sortButtonLabel());
    }
  }

  private onSort(): void {
    const key = this.sortKey();
    if (!key || !this.table) return;

    this.table.updateSort(key);
  }

  ngOnDestroy(): void {
    this.removeSortListener?.();
  }
}
