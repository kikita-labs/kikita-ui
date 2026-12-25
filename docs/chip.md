# Chip

`[kuiChip]` styles compact selected values, filter tokens, tags, and entity references.

Chip is different from Badge:

- Badge describes status.
- Chip represents a chosen value or removable filter.

## Import

```ts
import { KuiChip, KuiChipRemove } from '@kikita-labs/ui';
```

Add the runtime styles once: list `node_modules/@kikita-labs/ui/styles/kikita-ui.css` in the `styles`
of `angular.json`, or import it in the global stylesheet ([Installation](install.md)):

```css
@import '@kikita-labs/ui/styles';
```

## Usage

```html
<span kuiChip>Design</span>

<!-- Primary way to make a chip removable: the `removable` input renders a default
     crossmark button and wires up `removed` for you. -->
<span
  kuiChip
  size="sm"
  appearance="primary"
  removable
  removeLabel="Remove Design"
  (removed)="removeTag('design')"
>
  <span class="kui-chip-label">Design</span>
</span>

<button kuiChip type="button">Filter</button>
```

Only reach for `button[kuiChipRemove]` when the default button in `removable` isn't
enough — a custom icon, extra markup, or a design that needs a fully custom remove
control. It's a behavior-only directive (click handling, ARIA wiring) with no visual
of its own: project whatever content you want as the button's children, for example a
`kuiIconButton`:

```html
<span kuiChip size="sm" appearance="primary" (removed)="removeTag('design')">
  <span class="kui-chip-label">Design</span>
  <button kuiChipRemove kuiIconButton icon="x" size="xs" aria-label="Remove Design"></button>
</span>
```

`kuiIconButton` is its own directive; import `KuiIconButton` alongside
`KuiChip`/`KuiChipRemove` to use this pattern. See [Icon
Button](icon-button.md).

Do not combine `removable` and a projected `button[kuiChipRemove]` on the same chip —
pick one.

## Inputs

| Input         | Type                                                                     | Default     | Notes                                                                                                                    |
| ------------- | ------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------------------------------------------------------------ |
| `appearance`  | `'neutral' \| 'primary' \| 'success' \| 'warning' \| 'danger' \| 'info'` | `'neutral'` | Semantic visual treatment.                                                                                               |
| `size`        | `'xs' \| 'sm' \| 'md' \| 'lg'`                                           | `'md'`      | Use `sm` inside Select and Combobox controls.                                                                            |
| `disabled`    | `boolean`                                                                | `false`     | Reduces opacity and makes the remove action inert.                                                                       |
| `invalid`     | `boolean`                                                                | `false`     | Shows the invalid border treatment.                                                                                      |
| `removable`   | `boolean`                                                                | `false`     | Renders a default crossmark remove button as last child.                                                                 |
| `removeLabel` | `string \| undefined`                                                    | `undefined` | Accessible name for the `removable` button. Falls back to `"Remove"` when omitted — pass a value-specific label instead. |

## Outputs

| Output    | Type   | Notes                                                                               |
| --------- | ------ | ----------------------------------------------------------------------------------- |
| `removed` | `void` | Emitted when the `removable` button or a nested `button[kuiChipRemove]` is clicked. |

## Provider Defaults

Set `defaults.chip` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    chip: {
      /* options below */
    },
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    chip: {
      /* options below */
    },
  }),
];
```

| Option       | Values                         | Description                                                                                                            |
| ------------ | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| `size`       | `'xs' \| 'sm' \| 'md' \| 'lg'` | Component size. Takes precedence over the global `defaults.size`.                                                      |
| `removeIcon` | `KuiIconGlyph`                 | Icon of the remove button. Takes precedence over `defaults.icons.remove`. See [Structural Icons](structural-icons.md). |

Each option resolves as `local input > defaults.chip.<option> > built-in default`. See [DI defaults](di-defaults.md).

## Accessibility

- Static chip: use a non-interactive host such as `span`.
- Interactive chip: use a native `button` or `a`.
- Remove action is a native `<button>`, either the `removable` default or a projected
  `button[kuiChipRemove]`.
- Give the remove button an accessible name: `removeLabel` for `removable`, or an
  explicit `aria-label` such as `aria-label="Remove Design"` on a custom
  `button[kuiChipRemove]`.
- Disabled chips mark remove buttons as `aria-disabled="true"` and `tabindex="-1"`.
- Select and Combobox own keyboard behavior for Delete/Backspace selected-value removal.

## Tokens

Chip uses `--kui-chip-*` variables for dimensions, text, border, background, remove action, focus ring, and disabled opacity.

Core tokens:

- `--kui-chip-bg`
- `--kui-chip-bg-hover`
- `--kui-chip-border`
- `--kui-chip-text`
- `--kui-chip-radius`
- `--kui-chip-height-xs`
- `--kui-chip-height-sm`
- `--kui-chip-height-md`
- `--kui-chip-height-lg`
- `--kui-chip-remove-color`
- `--kui-chip-remove-color-hover`
- `--kui-chip-disabled-opacity`

<!-- color-tokens:begin -->

## Color Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the semantic role in the Default column.

| Token                                | Default                             | Controls                  |
| ------------------------------------ | ----------------------------------- | ------------------------- |
| `--kui-chip-bg-primary-hover`        | `--kui-color-primary-soft-bg-hover` | Background, primary hover |
| `--kui-chip-border-active`           | `--kui-color-border-control-hover`  | Border color, active      |
| `--kui-chip-border-focus`            | `--kui-color-focus`                 | Border color, focus       |
| `--kui-chip-border-invalid`          | `--kui-color-danger-indicator`      | Border color, invalid     |
| `--kui-chip-counter-color`           | `--kui-color-text-secondary`        | Counter color             |
| `--kui-chip-focus-ring-color`        | `--kui-color-focus`                 | Focus ring color          |
| `--kui-chip-remove-focus-ring-color` | `--kui-color-focus`                 | Remove focus ring color   |

<!-- color-tokens:end -->

<!-- geometry-tokens:begin -->

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                                     | Default             | Controls                      |
| ----------------------------------------- | ------------------- | ----------------------------- |
| `--kui-chip-padding-inline-end-removable` | `--kui-space-1`     | Padding, inline end removable |
| `--kui-chip-padding-inline-xs`            | `--kui-space-1`     | Padding, inline xs            |
| `--kui-chip-padding-inline-sm`            | `--kui-space-2`     | Padding, inline sm            |
| `--kui-chip-padding-inline-lg`            | `--kui-space-3`     | Padding, inline lg            |
| `--kui-chip-avatar-radius`                | `--kui-radius-full` | Avatar corner radius          |
| `--kui-chip-counter-padding-inline-sm`    | `--kui-space-2`     | Counter padding, inline sm    |

<!-- geometry-tokens:end -->
