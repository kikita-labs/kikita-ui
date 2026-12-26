import type { Signal } from '@angular/core';
import {
  computed,
  Directive,
  inject,
  InjectionToken,
  input,
  linkedSignal,
  signal,
} from '@angular/core';

import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

import { KuiI18n } from '../../i18n/kui-i18n';
import type { KuiTableMessages } from '../../i18n/kui-messages.interface';
import { KuiDefaults } from '../../providers/kui-defaults';
import { injectKuiRootSizeDefault } from '../../providers/kui-defaults.util';
import type { KuiSize } from '../../types';
import type { KuiActiveSortState, KuiSortState } from './types';

/** Injection token used by table child directives to access their parent table state. */
export const KUI_TABLE_CTX = new InjectionToken<KuiTable>('KuiTableContext');

@Directive({
  selector: 'table[kuiTable]',
  exportAs: 'kuiTable',
  host: {
    class: 'kui-table',
    '[attr.data-kui-size]': 'effectiveSize()',
  },
  providers: [{ provide: KUI_TABLE_CTX, useExisting: KuiTable }],
})
export class KuiTable<T = unknown> {
  /** Source rows. `sortedData()` gives them in the order of the active sort. */
  readonly data = input<readonly T[]>([]);
  /**
   * Returns the identity of a row, for example `(row) => row.id`. With it a selected row stays
   * selected when `data` is replaced by fresh copies. Rows are compared by reference without it.
   */
  readonly rowKey = input<((row: T) => unknown) | undefined>();
  /**
   * Tells whether a row can be selected. Every row can without it. The checkbox of a row that cannot
   * be selected is disabled, and select-all leaves the row as it is, so a row that is already in
   * `selected` stays there.
   */
  readonly isRowSelectable = input<((row: T) => boolean) | undefined>();
  /**
   * Selected rows. Bind `[(selected)]` to control the selection from outside, or `[selected]` to set
   * the initial one. A bound value also shows the selection column.
   */
  readonly selected = input<readonly T[] | undefined>();
  /**
   * Active sort. `[sort]` sets the initial sort and every later change of it; combined with
   * `(sortChange)`, as in `[(sort)]`, the parent orders the rows.
   */
  readonly sort = input<KuiSortState | undefined>();
  /** Per-instance text overrides; they win over the scoped and root messages. */
  readonly messages = input<Partial<KuiTableMessages> | undefined>();

  /** Table size. Defaults to `defaults.table.size`, then the global `defaults.size`, then md. */
  readonly size = input<KuiSize | undefined>();

  private readonly tableDefaults = inject(KuiDefaults).get('table');
  private readonly rootDefaultSize = injectKuiRootSizeDefault();

  private readonly _selectionChange$ = new Subject<T[]>();
  private readonly _sortChange$ = new Subject<KuiSortState>();

  /** Emits the selected rows after the user changes the selection. */
  readonly selectionChange = outputFromObservable(this._selectionChange$);
  /** Emits together with `selectionChange`; the output half of `[(selected)]`. */
  readonly selectedChange = outputFromObservable(this._selectionChange$);
  /** Emits the active sort, or `null` once it is cleared. While it is observed, the parent orders the rows. */
  readonly sortChange = outputFromObservable(this._sortChange$);

  private readonly i18n = inject(KuiI18n);
  private readonly comparators = signal<ReadonlyMap<string, (a: T, b: T) => number>>(new Map());
  private readonly _sortState = linkedSignal<KuiSortState>(() => this.sort() ?? null);
  private readonly _selectedItems = linkedSignal<readonly T[]>(() => this.selected() ?? []);
  private readonly selectedKeys = computed(
    () => new Set(this._selectedItems().map((row) => this.keyOf(row))),
  );

  /** Active sort, or `null` for none. */
  readonly sortState: Signal<KuiSortState> = this._sortState.asReadonly();

  protected readonly effectiveSize = computed(
    () => this.size() ?? this.tableDefaults()?.size ?? this.rootDefaultSize() ?? 'md',
  );

  /** Rows of `data` in the order to render: sorted here, or as given while `(sortChange)` is observed. */
  readonly sortedData = computed<T[]>(() => {
    const state = this._sortState();
    const rows = this.data();
    if (!state || this._sortChange$.observed) return [...rows];
    const comp = this.comparators().get(state.key);
    return [...rows].sort((a, b) => {
      const result = comp
        ? comp(a, b)
        : this.compareValues(
            (a as Record<string, unknown>)[state.key],
            (b as Record<string, unknown>)[state.key],
          );
      return state.direction === 'asc' ? result : -result;
    });
  });

  private readonly selectableRows = computed(() => {
    const isRowSelectable = this.isRowSelectable();
    return isRowSelectable ? this.data().filter((row) => isRowSelectable(row)) : this.data();
  });

  /** @internal Whether `isRowSelectable` leaves no row for the select-all checkbox. */
  readonly nothingSelectable = computed(
    () => this.isRowSelectable() !== undefined && this.selectableRows().length === 0,
  );

  /** Whether every row of `data` that can be selected is selected. */
  readonly allSelected = computed(() => {
    const rows = this.selectableRows();
    return rows.length > 0 && rows.every((row) => this.isSelected(row));
  });

  /** Whether some rows of `data` that can be selected, but not all of them, are selected. */
  readonly someSelected = computed(
    () => this.selectableRows().some((row) => this.isSelected(row)) && !this.allSelected(),
  );

  get selectionObserved(): boolean {
    return this.selected() !== undefined || this._selectionChange$.observed;
  }

  /** Whether the row is selected. */
  isSelected(item: T): boolean {
    return this.selectedKeys().has(this.keyOf(item));
  }

  /** Whether `isRowSelectable` lets the row be selected. */
  canSelect(item: T): boolean {
    return this.isRowSelectable()?.(item) ?? true;
  }

  /** Selects `item`, or clears its selection. Does nothing for a row that cannot be selected. */
  toggle(item: T): void {
    if (!this.canSelect(item)) return;

    const key = this.keyOf(item);
    const rows = this.isSelected(item)
      ? this._selectedItems().filter((row) => this.keyOf(row) !== key)
      : [...this._selectedItems(), item];

    this.select(rows);
  }

  /**
   * Selects every row of `data` that can be selected, or clears them when all are selected. Other rows
   * keep their state.
   */
  toggleAll(): void {
    const rows = this.selectableRows();
    const keys = new Set(rows.map((row) => this.keyOf(row)));
    const others = this._selectedItems().filter((row) => !keys.has(this.keyOf(row)));

    this.select(this.allSelected() ? others : [...others, ...rows]);
  }

  registerComparator(key: string, comp: (a: T, b: T) => number): void {
    if (this.comparators().get(key) === comp) return;
    this.comparators.update((current) => new Map(current).set(key, comp));
  }

  /** Moves the sort of a column on: ascending, descending, none. */
  updateSort(key: string): void {
    const current = this._sortState();
    const next: KuiSortState =
      current?.key === key && current.direction === 'desc'
        ? null
        : ({
            key,
            direction: current?.key === key && current.direction === 'asc' ? 'desc' : 'asc',
          } satisfies KuiActiveSortState);

    this._sortState.set(next);
    if (this._sortChange$.observed) {
      this._sortChange$.next(next);
    }
  }

  private keyOf(row: T): unknown {
    const rowKey = this.rowKey();
    return rowKey ? rowKey(row) : row;
  }

  /** Stores the selection with the current copy of every row that is still in `data`. */
  private select(rows: readonly T[]): void {
    const current = new Map(this.data().map((row) => [this.keyOf(row), row]));
    const next = rows.map((row) => current.get(this.keyOf(row)) ?? row);

    this._selectedItems.set(next);
    this._selectionChange$.next([...next]);
  }

  /** Orders numbers and dates by value, everything else as text of the current locale. */
  private compareValues(a: unknown, b: unknown): number {
    if (a == null && b == null) return 0;
    if (a == null) return -1;
    if (b == null) return 1;
    if (typeof a === 'number' && typeof b === 'number') return a - b;
    if (a instanceof Date && b instanceof Date) return a.getTime() - b.getTime();

    const locale = this.i18n.locale();
    const collator = this.i18n.cached(`table:${locale}`, () => new Intl.Collator(locale));

    return collator.compare(String(a), String(b));
  }
}
