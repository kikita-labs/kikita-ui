# Segmented

`kui-segmented` is a compound component for exclusive option selection, rendered as a segmented
control with an animated sliding thumb.

## Import

```ts
import { KuiSegmented, KuiSegment } from '@kikita-labs/ui';
```

## Usage

```html
<kui-segmented [(value)]="view">
  <button kuiSegment value="list">List</button>
  <button kuiSegment value="grid">Grid</button>
  <button kuiSegment value="calendar">Calendar</button>
</kui-segmented>
```

### Sizes

```html
<kui-segmented size="sm" [(value)]="view">...</kui-segmented>
```

### Signal Forms

`kui-segmented` implements `FormValueControl<string>`, so it takes `[formField]` directly
(it is not a native element, so `[formField]` goes on `kui-segmented` itself, not on `kui-field`):

```html
<kui-field label="View">
  <kui-segmented [formField]="myForm.view">
    <button kuiSegment value="list">List</button>
    <button kuiSegment value="grid">Grid</button>
  </kui-segmented>
</kui-field>
```

## Inputs - `kui-segmented`

- `value`: two-way model - value of the active segment. Bound by `[formField]` or `[(value)]`.
- `selected`: **deprecated**, use `value` instead. Kept in sync with `value` for markup written
  before Signal Forms support existed; planned for removal in the next major version.
- `size`: `xs | sm | md | lg` (default: `md`)
- `disabled`: `boolean` - disables every segment. Set by `[formField]` or directly.
- `invalid`, `errors`, `touched`: set by `[formField]`.

`focus(options?)` focuses the selected segment, or the first enabled one when nothing is selected, so
`field().focusBoundControl()` reaches the control. It does nothing while every segment is disabled.
`kui-segmented` has no `required` input: a segmented control always shows one active segment, so it
does not expose a required state.

## Outputs

- `touch`: emitted whenever an enabled segment is selected, including when it was already
  selected. Focus and blur alone do not emit it.

## Inputs - `[kuiSegment]`

- `value`: `string` - identifier for this segment
- `disabled`: `boolean`

## Keyboard

| Key                        | Action                                                                        |
| -------------------------- | ----------------------------------------------------------------------------- |
| `ArrowRight` / `ArrowDown` | Focus and select the next enabled segment; after the last one, the first      |
| `ArrowLeft` / `ArrowUp`    | Focus and select the previous enabled segment; before the first one, the last |
| `Home`                     | Focus and select the first enabled segment                                    |
| `End`                      | Focus and select the last enabled segment                                     |
| `Enter` / `Space`          | Select the focused segment                                                    |

As with native radio buttons, the selection follows the focus, so `value` changes with every arrow key.

## Provider Defaults

Set `defaults.segmented` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    segmented: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    segmented: {/* options below */},
  }),
];
```

| Option | Values                         | Description                                                       |
| ------ | ------------------------------ | ----------------------------------------------------------------- |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Component size. Takes precedence over the global `defaults.size`. |

Each option resolves as `local input > defaults.segmented.<option> > built-in default`. See [DI defaults](di-defaults.md).

## Accessibility

- `role="radiogroup"` on `kui-segmented`
- Inside `kui-field` the group takes the label as its name and the hint and error as its description;
  an `aria-label` or `aria-labelledby` of its own wins. Outside a field, set `aria-label`
- `role="radio"` and `aria-checked` on each segment
- Roving `tabindex`

## Animation

Sliding thumb repositions via `afterEveryRender` using `offsetLeft` / `offsetWidth`. Transition:
`transform` and `width` 220ms. No animation runs on first render.

## CSS Variables

- `--kui-seg-bg`
- `--kui-seg-border`
- `--kui-seg-radius`
- `--kui-seg-padding` (default: `2px`)
- `--kui-seg-gap`
- `--kui-seg-height`
- `--kui-seg-px`
- `--kui-seg-item-radius`
- `--kui-seg-item-gap`
- `--kui-seg-item-bg-active`
- `--kui-seg-fg`
- `--kui-seg-fg-hover`
- `--kui-seg-fg-active`
- `--kui-seg-font-size`
- `--kui-seg-font-weight`
- `--kui-seg-font-weight-active`

<!-- color-tokens:begin -->

## Color Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the semantic role in the Default column.

| Token                        | Default             | Controls         |
| ---------------------------- | ------------------- | ---------------- |
| `--kui-seg-focus-ring-color` | `--kui-color-focus` | Focus ring color |

<!-- color-tokens:end -->
