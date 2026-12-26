# Table

`kuiTable` is a directive-based compound primitive for native data tables. It
provides sort state, row selection, and sticky column/header coordination through
a shared DI context while preserving table semantics.

## Import

```ts
import {
  KuiCell,
  KuiRow,
  KuiSelectCell,
  KuiSelectTh,
  KuiTable,
  KuiTh,
  KuiThGroup,
} from '@kikita-labs/ui';
```

## Usage

```ts
protected readonly rows = [
  { id: 1, name: 'Ada Lovelace', status: 'Active' },
  { id: 2, name: 'Alan Turing', status: 'Invited' },
];
```

```html
<table kuiTable [data]="rows" #table="kuiTable">
  <thead>
    <tr kuiThGroup>
      <th kuiSelectTh ariaLabel="Select all rows"></th>
      <th kuiTh sortKey="name">Name</th>
      <th kuiTh sortKey="status">Status</th>
      <th kuiTh>Actions</th>
    </tr>
  </thead>
  <tbody>
    @for (row of table.sortedData(); track row.id) {
    <tr kuiRow [value]="row">
      <td kuiSelectCell [ariaLabel]="'Select ' + row.name"></td>
      <td kuiCell>{{ row.name }}</td>
      <td kuiCell>{{ row.status }}</td>
      <td kuiCell>...</td>
    </tr>
    }
  </tbody>
</table>
```

## Inputs: `table[kuiTable]`

| Input             | Type                           | Default | Description                                                                                              |
| ----------------- | ------------------------------ | ------- | -------------------------------------------------------------------------------------------------------- |
| `data`            | `T[]`                          | `[]`    | Source rows for sorting/selection.                                                                       |
| `rowKey`          | `(row: T) => unknown`          | -       | Row identity, for example `(row) => row.id`. Rows are compared by reference without it.                  |
| `isRowSelectable` | `(row: T) => boolean`          | -       | Tells whether a row can be selected. Every row can without it.                                           |
| `selected`        | `readonly T[]`                 | -       | Selected rows. Two-way with `[(selected)]`.                                                              |
| `sort`            | `KuiSortState`                 | -       | Active sort, for example the initial one.                                                                |
| `size`            | `'xs' \| 'sm' \| 'md' \| 'lg'` | `'md'`  | Table density and typography scale.                                                                      |
| `messages`        | `Partial<KuiTableMessages>`    | -       | Text overrides for this instance (row checkboxes and sort buttons). See [Internationalization](i18n.md). |

## Inputs: `th[kuiTh]`

| Input        | Type                     | Default | Description                                                   |
| ------------ | ------------------------ | ------- | ------------------------------------------------------------- |
| `sortKey`    | `string \| undefined`    | -       | Enables sort for this column; usually matches a row property. |
| `comparator` | `(a: T, b: T) => number` | -       | Custom sort function for the column. `T` is inferred from it. |
| `sticky`     | `boolean`                | `false` | Pins this header cell to the left with `position: sticky`.    |

Sortable headers render a native `<button type="button">` inside the `<th>`.
The `<th>` owns `aria-sort`; the button owns the keyboard and click interaction.

## Inputs: `tr[kuiRow]`

| Input   | Type             | Description                                                                              |
| ------- | ---------------- | ---------------------------------------------------------------------------------------- |
| `value` | `T \| undefined` | Data object used for selected state. Omit it for a presentational row without selection. |

## Sort

Clicking a sortable header cycles through `asc`, `desc`, and clear. Active sort
state is available on the directive as `sortState: Signal<KuiSortState>`, where
`null` means no active sort. Sorted rows are exposed as `sortedData:
Signal<T[]>`.

When `(sortChange)` is not observed, `kuiTable` sorts `data` locally. When
`(sortChange)` is observed, `kuiTable` emits sort state and leaves row ordering
to the parent. The clear state emits `null`.

Without a `comparator`, numbers and `Date` values are ordered by value and everything else as text
of the current library locale. Empty values come first in ascending order.

Set the sort from outside with `[sort]`, for example `[sort]="{ key: 'name', direction: 'asc' }"` as
the initial one; the table still orders the rows. `[(sort)]` observes `(sortChange)`, so the parent
orders them.

## Selection

Bind `[(selected)]` to read and set the selected rows. `(selectionChange)` emits the same rows.

`th[kuiSelectTh]` renders a native checkbox for select-all / indeterminate
state. `td[kuiSelectCell]` renders a native checkbox for each row. Selected
values are tracked internally; `isSelected(value)` returns `boolean`.

The selection covers more than the rows on screen: select-all changes only the rows in `data`, so the
rows picked on other pages stay selected. Set `rowKey` when `data` is reloaded from a server; the
selection then survives the new objects, and `(selectionChange)` emits the fresh copies.

Set `isRowSelectable` when some rows must not be selected. Their checkbox is disabled, and select-all
and its state cover only the other rows. A locked row that you put into `selected` yourself stays
selected.

```html
<table kuiTable [data]="users()" [isRowSelectable]="canPick" [(selected)]="picked">
  ...
</table>
```

```ts
protected readonly canPick = (user: User) => !user.locked;
```

The selection column appears only when `selected` is bound or `(selectionChange)` is observed.

The selection checkboxes are named by the `table.selectRow` and `table.selectAllRows` messages (`Select row`, `Select all rows`) and the sort buttons by `sortAscending`, `sortDescending` and `clearSort`. Use `ariaLabel` on selection cells when the row has a human-readable name:

```html
<th kuiSelectTh ariaLabel="Select all users"></th>
<td kuiSelectCell [ariaLabel]="'Select ' + row.name"></td>
```

## Sticky

Add `sticky` to `th[kuiTh]` to pin the header column. Add `sticky` to `td[kuiCell]`
on matching body cells.

## Empty And Loading States

The rows are yours, so the table needs no option for either state. Write a row that spans all columns in
the `@empty` block:

```html
<tbody>
  @for (row of table.sortedData(); track row.id) {
  <tr kuiRow [value]="row">
    <td kuiCell>{{ row.name }}</td>
    <td kuiCell>{{ row.status }}</td>
  </tr>
  } @empty {
  <tr>
    <td kuiCell colspan="2">
      <kui-empty-state context="no-results" heading="No users found" />
    </td>
  </tr>
  }
</tbody>
```

While the rows load, draw placeholder rows with `kuiSkeleton` and mark the table as busy:

```html
<table kuiTable [data]="users()" #table="kuiTable" [attr.aria-busy]="loading() ? 'true' : null">
  <!-- thead as usual -->
  <tbody>
    @if (loading()) { @for (placeholder of [1, 2, 3]; track placeholder) {
    <tr>
      <td kuiCell><span kuiSkeleton></span></td>
      <td kuiCell><span kuiSkeleton shape="badge"></span></td>
    </tr>
    } } @else { @for (row of table.sortedData(); track row.id) {
    <tr kuiRow [value]="row">
      <td kuiCell>{{ row.name }}</td>
      <td kuiCell>{{ row.status }}</td>
    </tr>
    } }
  </tbody>
</table>
```

Count the selection column in `colspan` when the table has one. Import `KuiEmptyState` and `KuiSkeleton`
from `@kikita-labs/ui`; see [Empty State](empty-state.md) and [Skeleton](skeleton.md).

## Provider Defaults

Set `defaults.table` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    table: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    table: {/* options below */},
  }),
];
```

| Option | Values                         | Description                                                       |
| ------ | ------------------------------ | ----------------------------------------------------------------- |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Component size. Takes precedence over the global `defaults.size`. |

Each option resolves as `local input > defaults.table.<option> > built-in default`. See [DI defaults](di-defaults.md).

## Accessibility

- Keep real `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, and `<td>` markup.
- Sortable headers keep `aria-sort` on `<th>` and expose the action through a
  native button.
- Selection uses native checkboxes with accessible labels. A row that `isRowSelectable` rejects keeps
  its checkbox with the native `disabled` attribute. When no row can be selected, select-all is
  disabled too. Say in the row why it cannot be selected when that is not obvious.
- Add a native `<caption>` in product tables when the surrounding page does not
  already provide a clear table title.
- Avoid putting complex interactive widgets inside cells unless their focus
  order and labels are explicitly tested.

## CSS Variables

- `--kui-table-font-size`
- `--kui-table-th-py`
- `--kui-table-cell-px`
- `--kui-table-row-py`
- `--kui-table-th-fg`
- `--kui-table-th-bg`
- `--kui-table-border`
- `--kui-table-row-border`
- `--kui-table-row-hover-bg`
- `--kui-table-row-selected-bg`
- `--kui-table-row-selected-accent`
- `--kui-table-sort-active-color`
- `--kui-table-bg`

<!-- color-tokens:begin -->

## Color Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the semantic role in the Default column.

| Token                                           | Default                         | Controls                           |
| ----------------------------------------------- | ------------------------------- | ---------------------------------- |
| `--kui-table-color`                             | `--kui-color-text`              | Color                              |
| `--kui-table-sort-color-hover`                  | `--kui-color-text`              | Sort color, hover                  |
| `--kui-table-checkbox-border`                   | `--kui-color-border-control`    | Checkbox border color              |
| `--kui-table-checkbox-border-hover`             | `--kui-color-primary-indicator` | Checkbox border color, hover       |
| `--kui-table-checkbox-bg-checked`               | `--kui-color-primary-fill`      | Checkbox background, checked       |
| `--kui-table-checkbox-border-checked`           | `--kui-color-primary-indicator` | Checkbox border color, checked     |
| `--kui-table-checkbox-mark-color`               | `--kui-color-primary-on-fill`   | Checkbox mark color                |
| `--kui-table-checkbox-mark-color-indeterminate` | `--kui-color-primary-on-fill`   | Checkbox mark color, indeterminate |
| `--kui-table-sort-focus-ring-color`             | `--kui-color-focus`             | Sort focus ring color              |
| `--kui-table-checkbox-focus-ring-color`         | `--kui-color-focus`             | Checkbox focus ring color          |

<!-- color-tokens:end -->

<!-- geometry-tokens:begin -->

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                                | Default               | Controls                     |
| ------------------------------------ | --------------------- | ---------------------------- |
| `--kui-table-th-sort-button-radius`  | `--kui-radius-xs`     | Th sort button corner radius |
| `--kui-table-th-sort-icon-font-size` | `--kui-text-2xs-size` | Th sort icon font size       |

<!-- geometry-tokens:end -->
