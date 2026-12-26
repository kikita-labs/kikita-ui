import { isPlatformBrowser } from '@angular/common';
import type { AfterViewChecked, AfterViewInit, OnDestroy } from '@angular/core';
import {
  booleanAttribute,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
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
export class KuiTh<T = unknown> implements AfterViewChecked, AfterViewInit, OnDestroy {
  private readonly table = inject(KUI_TABLE_CTX, { optional: true });
  private readonly el = inject<ElementRef<HTMLTableCellElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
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
    const button = this.renderer.createElement('button') as HTMLButtonElement;
    this.renderer.setAttribute(button, 'type', 'button');
    this.renderer.addClass(button, 'kui-th__sort-button');

    Array.from(host.childNodes).forEach((node) => this.renderer.appendChild(button, node));
    this.renderer.appendChild(host, button);
    this.removeSortListener = this.renderer.listen(button, 'click', () => this.onSort());
    this.sortButton = button;
  }

  ngAfterViewInit(): void {
    // Hydration expects the header as the template wrote it, so the server does not wrap the text.
    if (!this.sortKey() || !this.isBrowser) return;
    this.ensureSortButton();
    this.readColumnLabel();
    if (this.sortButton) {
      this.renderer.setAttribute(this.sortButton, 'aria-label', this.sortButtonLabel());
    }
  }

  ngAfterViewChecked(): void {
    this.readColumnLabel();
  }

  /** The header text can change later, for example with the language of the page. */
  private readColumnLabel(): void {
    if (!this.sortButton) return;
    this.sortColumnLabel.set(this.sortButton.textContent?.trim() || this.sortKey() || 'column');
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
