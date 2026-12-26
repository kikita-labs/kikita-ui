# Combobox

`input[kuiCombobox]` converts a native text input into a searchable Kikita combobox trigger.

Use Select for fixed choices without typing. Use Combobox when users need to type a query,
filter local options, or load options from an API. Multiple chip-backed selection is intentionally
not part of Combobox; it belongs to a future input-chip or multi-select primitive.

## Import

```ts
import {
  KuiCombobox,
  KuiComboboxHighlightPipe,
  KuiDropdown,
  KuiField,
  KuiOption,
  provideKuiDefaults,
} from '@kikita-labs/ui';
```

Add the runtime styles once: list `node_modules/@kikita-labs/ui/styles/kikita-ui.css` in the `styles`
of `angular.json`, or import it in the global stylesheet ([Installation](install.md)):

```css
@import '@kikita-labs/ui/styles';
```

## Basic Usage

```html
<kui-field label="Assignee">
  <input
    kuiCombobox
    [(value)]="assignee"
    [(query)]="query"
    [kuiLabelFn]="personLabel"
    placeholder="Search people..."
    (search)="query.set($event)"
  />

  <kui-dropdown>
    @for (person of filteredPeople(); track person.id) {
    <button kuiOption [value]="person">
      <span class="kui-combobox-match-label">
        @for (segment of person.name | kuiComboboxHighlight: query(); track $index) { @if
        (segment.match) {
        <mark class="kui-combobox-highlight">{{ segment.text }}</mark>
        } @else {
        <span>{{ segment.text }}</span>
        } }
      </span>
    </button>
    } @empty {
    <div class="kui-combobox-empty">No people found</div>
    }
  </kui-dropdown>
</kui-field>
```

```ts
assignee = signal<Person | null>(null);
query = signal('');
personLabel = (person: Person) => person.name;
filteredPeople = computed(() => {
  const q = this.query().toLocaleLowerCase();
  return q
    ? this.people.filter((person) => person.name.toLocaleLowerCase().includes(q))
    : this.people;
});
```

Inside `kui-field`, Combobox inherits field id, label association, `aria-describedby`,
invalid state, and field size. With Angular Signal Forms, the field gates the required error and
`aria-invalid` state until the control is touched; selecting a valid option clears that state.

## API Search

Use `(search)` for remote requests. The directive does not own async data; the application updates
the projected dropdown options when results arrive.

```html
<kui-field label="Reviewer">
  <input
    kuiCombobox
    [(value)]="reviewer"
    [(query)]="reviewerQuery"
    [loading]="loading()"
    [kuiLabelFn]="personLabel"
    placeholder="Type to search..."
    (search)="loadReviewers($event)"
  />

  <kui-dropdown>
    @if (loading()) {
    <div class="kui-combobox-loading-row">
      <span class="kui-combobox-loader" aria-hidden="true"></span>
      Loading people
    </div>
    } @else { @for (person of reviewers(); track person.id) {
    <button kuiOption [value]="person">{{ person.name }}</button>
    } @empty {
    <div class="kui-combobox-empty">No matches</div>
    } }
  </kui-dropdown>
</kui-field>
```

```ts
loadReviewers(query: string): void {
  this.loading.set(true);
  this.api.searchPeople(query).subscribe((people) => {
    this.reviewers.set(people);
    this.loading.set(false);
  });
}
```

Use `mode="async"` as documentation of intent when filtering is remote. The mode keeps filtering
outside the directive.

## Option Groups

Options can sit in `[kuiOptionGroup]`, as in [Select](select.md#option-groups). The application
filters the options, so hide a group without matches with `@if`:

```html
@for (team of filteredTeams(); track team.name) { @if (team.people.length) {
<div kuiOptionGroup [label]="team.name">
  @for (person of team.people; track person.id) {
  <button kuiOption [value]="person">{{ person.name }}</button>
  }
</div>
} }
```

## Free Input

```html
<kui-field label="Tag">
  <input kuiCombobox mode="free" [(value)]="tag" placeholder="Type or choose..." />
  <kui-dropdown>
    <button kuiOption value="Bug">Bug</button>
    <button kuiOption value="Feature">Feature</button>
  </kui-dropdown>
</kui-field>
```

`mode="free"` stores typed text as the control value. In the default `filter` mode, editing text
clears the selected value until the user selects a projected `kuiOption`.

## Restore The Value On Blur

With `restoreOnBlur`, an edit that chose no option is undone when focus leaves the control and its
panel: the previous value and its label come back and `query` is cleared.

```html
<kui-field label="Assignee">
  <input kuiCombobox restoreOnBlur [(value)]="assignee" [(query)]="query" />
  <kui-dropdown>
    @for (name of names(); track name) {
    <button kuiOption [value]="name">{{ name }}</button>
    }
  </kui-dropdown>
</kui-field>
```

- Text typed into a combobox without a value is cleared.
- A field the user emptied stays empty.
- The value is still `null` while the user types.
- Moving to an option or switching to another window does not end the edit.
- `search` does not emit when the value comes back; `query` changes to `''`.
- `mode="free"` ignores the input, because the typed text is the value.

## Inputs And Outputs

| API             | Type                                  | Default    | Notes                                                                                                  |
| --------------- | ------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------ |
| `value`         | `T \| string \| null`                 | `null`     | Selected value. Bound by `[formField]` or `[(value)]`.                                                 |
| `query`         | `string`                              | `''`       | Current search text.                                                                                   |
| `search`        | `OutputEmitterRef<string>`            | -          | Emits on every native input edit. Use for local or remote search.                                      |
| `kuiLabelFn`    | `(item: T) => string`                 | `String()` | Maps selected object values to input text.                                                             |
| `compareWith`   | `(option: T, selected: T) => boolean` | `===`      | Tells whether an option and the selected value are the same. Use it for objects loaded separately.     |
| `placeholder`   | `string`                              | `''`       | Native input placeholder.                                                                              |
| `messages`      | `Partial<KuiComboboxMessages>`        | -          | Text overrides for this instance (`openOptions`, `closeOptions`). See [Internationalization](i18n.md). |
| `mode`          | `'filter' \| 'free' \| 'async'`       | `'filter'` | `free` stores typed text; `async` documents external filtering.                                        |
| `clearable`     | `boolean \| undefined`                | `true`     | Shows clear affordance. Falls back to combobox/field providers.                                        |
| `restoreOnBlur` | `boolean \| undefined`                | `false`    | Puts the previous value back when focus leaves without a choice. Falls back to `defaults.combobox`.    |
| `loading`       | `boolean`                             | `false`    | Shows suffix loader; loading row content is projected.                                                 |
| `disabled`      | `boolean`                             | `false`    | Disables the input.                                                                                    |
| `readonly`      | `boolean`                             | `false`    | Keeps value readable but prevents editing.                                                             |
| `invalid`       | `boolean`                             | `false`    | Applies ARIA invalid state; field also contributes invalid state.                                      |

## Accessibility

- The host remains a native `<input>`.
- The input uses `role="combobox"`, `aria-haspopup="listbox"`, `aria-expanded`, and `aria-controls`.
- `kui-field` provides label, hint, error, required marker, `aria-describedby`, and inherited invalid state.
- `kui-dropdown` renders the popup listbox through Angular CDK overlay.
- `kuiOption` provides `role="option"`, `aria-selected`, disabled state, click selection, and keyboard navigation.
- Arrow keys open the dropdown and move focus to the first or last enabled option.
- Between options, `ArrowDown`, `ArrowUp`, `Home` and `End` move focus.
- Escape closes the dropdown.

## Provider Defaults

Use `provideKuiDefaults` (or `provideKikitaUi({ defaults })`) for combobox defaults:

```ts
providers: [
  provideKuiDefaults({
    combobox: { clearable: true },
  }),
];
```

```text
clearable: local input > defaults.combobox > defaults.field > true
restoreOnBlur: local input > defaults.combobox > false
```

Combobox inherits shared clearable semantics from `KuiFieldControlOptions`. See
`docs/di-defaults.md` before adding or changing provider defaults.

### Configurable options

`defaults.combobox`:

| Option          | Values         | Description                                                                                                                    |
| --------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `clearable`     | `boolean`      | When true, field controls with clear affordances show a clear button by default.                                               |
| `restoreOnBlur` | `boolean`      | Puts the previous value back when focus leaves after an edit that chose no option.                                             |
| `chevronIcon`   | `KuiIconGlyph` | Icon of the options toggle. Takes precedence over `defaults.icons.pickerChevron`. See [Structural Icons](structural-icons.md). |
| `clearIcon`     | `KuiIconGlyph` | Icon of the clear button. Takes precedence over `defaults.icons.clear`. See [Structural Icons](structural-icons.md).           |

## Tokens

Combobox uses `--kui-combobox-*` variables for suffix affordances, loader, and highlight treatment.
Field geometry, border, radius, focus ring, invalid state, label, hint, and error rendering come from
`kui-field` and `kui-input` tokens.

<!-- color-tokens:begin -->

## Color Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the semantic role in the Default column.

| Token                                   | Default                         | Controls                |
| --------------------------------------- | ------------------------------- | ----------------------- |
| `--kui-combobox-chevron-color-expanded` | `--kui-color-primary-text`      | Chevron color, expanded |
| `--kui-combobox-loader-color`           | `--kui-color-primary-indicator` | Loader color            |
| `--kui-combobox-empty-color`            | `--kui-color-text-secondary`    | Empty color             |
| `--kui-combobox-loader-track-color`     | `--kui-color-border`            | Loader track color      |

<!-- color-tokens:end -->

<!-- geometry-tokens:begin -->

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                                         | Default              | Controls                                                       |
| --------------------------------------------- | -------------------- | -------------------------------------------------------------- |
| `--kui-combobox-loader-radius`                | `--kui-radius-full`  | Loader corner radius                                           |
| `--kui-combobox-match-label-font-size`        | `--kui-text-sm-size` | Match label font size                                          |
| `--kui-combobox-empty-padding-block`          | `--kui-space-4`      | Empty padding, block                                           |
| `--kui-combobox-empty-padding-inline`         | `--kui-space-3`      | Empty padding, inline                                          |
| `--kui-combobox-empty-font-size`              | `--kui-text-sm-size` | Empty font size                                                |
| `--kui-combobox-loading-row-gap`              | `--kui-space-2`      | Loading row gap                                                |
| `--kui-combobox-padding-inline-end`           | `34px`               | Input end padding that clears the chevron                      |
| `--kui-combobox-padding-inline-end-clearable` | `56px`               | Input end padding that clears the clear button and the chevron |

<!-- geometry-tokens:end -->
