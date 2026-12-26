# Field

`kui-field` wraps a native control with label, hint, error, and required semantics.

## Import

```ts
import { KuiField, KuiInput, KuiInputGroup, provideKuiDefaults } from '@kikita-labs/ui';
```

## Usage

```html
<kui-field label="Email" hint="Use your work email" required>
  <input kuiInput type="email" />
</kui-field>

<kui-field label="Email" error="Email is required">
  <input kuiInput type="email" />
</kui-field>
```

When `kuiInput` is projected inside `kui-field`, it receives the field id, `aria-describedby`, and invalid state automatically.
A control with its own `id` keeps it, and the label points at that id. With several controls in one
field the label points at the first.

Use `kui-field` as the default wrapper for input-like controls whenever a visible label, hint,
error, or required marker is needed. Do not hand-wire those pieces around Kikita inputs in docs,
playground pages, or examples.

## Signal Forms

Bind Angular Signal Forms to the native control with `[formField]`:

```html
<kui-field label="Project" hint="Minimum 3 characters">
  <input kuiInput [formField]="profileForm.project" />
</kui-field>
```

`kui-field` owns label, hint, error text, required marker, and ARIA description wiring. Angular
Signal Forms owns the form state. If the projected Kikita control has `[formField]` with a
`required(...)` validator, the required marker is inferred automatically. If the field has errors
with `message` values, the first message is rendered automatically unless `hideErrors` is set.
`hideErrors` hides rendered error messages, including explicit `error` input and projected
`kuiError` content, but keeps invalid state. An explicit `required` input on `kui-field`
overrides the inferred state.

### Errors Without A Message

A validator without a `message`, such as `required(path.email)`, leaves a red field with no text. Set
`defaults.field.errorMessage` once to give every such error a text by its `kind`:

```ts
const texts: Partial<Record<string, string>> = {
  required: 'Fill in this field',
  email: 'Enter an email',
};

provideKikitaUi({
  defaults: { field: { errorMessage: (error) => texts[error.kind] } },
});
```

The function gets the first error of the touched field and runs only when no error has a `message`. It is
tracked, so a signal of translations read inside it updates the text. Return `undefined` to show nothing.
The order is the `error` input, the first `message`, then this function. A projected `kuiError` turns the
function off, so the text does not appear twice. The library ships no texts of its own.

### All Errors At Once

The field shows one message at a time. To list them all, leave `message` out of the validators and loop
over the errors in a projected `kuiError`:

```html
<kui-field label="Password">
  <input kuiInput type="password" [formField]="loginForm.password" />
  @if (loginForm.password().touched() && loginForm.password().invalid()) {
  <div kuiError>
    @for (error of loginForm.password().errors(); track error.kind) {
    <div>{{ texts[error.kind] }}</div>
    }
  </div>
  }
</kui-field>
```

## Required State For Assistive Technology

The required marker is visual only (`aria-hidden`). The field also exposes the merged required state,
from the explicit `required` input or the Signal Forms `required(...)` validator, to assistive
technology as `aria-required="true"` on the projected control. Signal Forms already writes the native
`required` attribute on native controls; `kui-field` never writes the native attribute, and the two
describe one state, so nothing is announced twice.

Every control that has a role supporting `aria-required` receives it: Input, Textarea, Checkbox, Switch,
Number Input, Color Input, Select, Combobox, Date Picker and Time Picker. Two controls are exceptions: a
single Radio does not support it, because the requirement belongs to the radio group (put
[`kuiRadioGroup`](radio.md#radio-group) around the radios to expose it), and Slider does not, because its
role does not support the state. `kui-otp-input` marks only its first cell, the one the label points at.
`kui-segmented` always has one active segment and exposes no required state.

```html
<kui-field label="Project" hint="Minimum 3 characters" hideErrors>
  <input kuiInput [formField]="profileForm.project" />
</kui-field>
```

## Projected Content

Use projected marker directives when the label, hint, or error needs custom template logic:

```html
<kui-field>
  <label kuiLabel>Email</label>
  <input kuiInput type="email" [formField]="profileForm.email" />
  <p kuiHint>Use your work email</p>

  @if (shouldShowEmailError()) {
  <p kuiError>Email is required</p>
  }
</kui-field>
```

`kuiLabel`, `kuiHint`, and `kuiError` keep the same field wiring. `kuiError` is manual content:
render it with `@if` when you want custom visibility rules.

Do not use `[hidden]` for custom error visibility. Prefer Angular control flow so the error element
is not rendered unless it should be part of the field semantics.

## Affixes And Field Actions

Drop `kuiFieldAffix` directly inside `kui-field` for prefix text, suffix text, leading icons, or
trailing actions. `kui-field` detects it and switches its control slot to shared `.kui-input-group`
chrome (flex layout, one shared border) automatically — no wrapper `<div>` needed. One directive,
three looks, auto-detected from the host element:

- `<button kuiFieldAffix>` (any `<button>`) — action styling (compact, borderless, its own
  hover/active/focus-visible states). Do not also add `kuiButton`/`kuiIconButton` — their own
  chrome fights this compact affix chrome.
- `<kui-icon kuiFieldAffix>` — icon styling (fixed square slot). `aria-hidden` is delegated to
  `kui-icon` itself, so a labeled icon still announces.
- anything else — muted text styling (`emphasis` input for full-color text instead of muted).

```html
<kui-field label="Project URL" hint="The prefix and suffix are visual field chrome.">
  <span kuiFieldAffix>https://</span>
  <input kuiInput aria-label="Project slug" />
  <span kuiFieldAffix>.dev</span>
</kui-field>

<kui-field label="Search">
  <kui-icon kuiFieldAffix name="search" />
  <input kuiInput aria-label="Search query" />
  <button kuiFieldAffix type="button" aria-label="Clear search">
    <kui-icon name="x" />
  </button>
</kui-field>
```

`kui-icon` also accepts a raw `<svg>` as projected content when `name`/`source`/`src` are all
unset — a synchronous escape hatch for a one-off icon that isn't worth registering via
`provideKuiIcons`:

```html
<kui-icon kuiFieldAffix>
  <svg viewBox="0 0 24 24">...</svg>
</kui-icon>
```

A `<span kuiLoader kuiFieldAffix>` also auto-detects as icon styling (a spinner is icon-shaped),
but keeps its own `role="status"`/`aria-live`/`aria-label` — `kuiFieldAffix` never touches those.

`kuiFieldAffixIcon` (decorative icon that isn't `kui-icon`, e.g. a raw `<svg>` with no aria
handling of its own) and `kuiFieldAction` (explicit alias for the button case) still work as
explicit overrides for markup written before this auto-detection existed, or for content the
auto-detection can't see through — prefer `kuiFieldAffix` for new code:

```html
<kui-field label="Search">
  <span kuiFieldAffixIcon>...</span>
  <input kuiInput aria-label="Search query" />
  <button kuiFieldAction type="button" aria-label="Clear search">...</button>
</kui-field>
```

These are directives, not bare CSS classes — import `KuiFieldAffix`,
`KuiFieldAffixIcon`, and `KuiFieldAction` from `@kikita-labs/ui`.

For field chrome none of this covers (spinners built from a bare `<span>` with no `kuiLoader`,
other custom markup), build `.kui-input-group` by hand and import `KuiInputGroup`. The
directive delegates clicks on non-interactive field chrome — prefix text, suffix text, decorative
icons, empty group space — to the first enabled native control inside the group. Interactive
descendants such as clear buttons, chevrons, visibility toggles, links, and the control itself
keep their own behavior:

```html
<kui-field>
  <label kuiLabel>API key</label>
  <div class="kui-input-group">
    <input kuiInput aria-label="API key" />
    <span class="kui-affix-spinner" role="status" aria-label="Checking key"></span>
  </div>
</kui-field>
```

Decorative icons should use `aria-hidden="true"`. Interactive field actions must be native
buttons with accessible names.

## Rich Messages

Projected `kuiHint` and `kuiError` can use `.kui-field-message` for icon + text layouts:

```html
<kui-field>
  <label kuiLabel>API key</label>
  <input kuiInput />
  <p kuiHint class="kui-field-message">
    <span class="kui-field-message-icon" aria-hidden="true">...</span>
    <span>Stored encrypted. <a href="/security">Learn more</a>.</span>
  </p>
</kui-field>
```

Error messages are still part of `aria-describedby` when projected with `kuiError`.

## Inputs

- `label`: shorthand label text
- `hint`: shorthand hint text
- `error`: explicit error text override
- `hideErrors`: hides rendered error messages while keeping invalid state
- `required`: explicit required marker override; also drives `aria-required` on the control (see below)
- `size`: `xs | sm | md | lg`

## Provider Defaults

Use `provideKuiDefaults` (or `provideKikitaUi({ defaults })`) for field defaults:

```ts
providers: [provideKuiDefaults({ field: { size: 'sm', hideErrors: true } })];
```

Use root `provideKikitaUi({ defaults: { size: 'sm' } })` when the whole application should prefer
a different default control size. `kui-field` and projected native controls use that root size
unless a field-specific provider or local `size` input overrides it.

Local inputs always win over provider defaults:

```text
local input > defaults.field > defaults.size > component default
```

Controls inside the field (`kuiInput`, `kuiTextarea`, `kuiCheckbox`, `kuiRadio`, `kuiSwitch`,
`kuiColorInput`, `kuiNumberInput`, `kui-otp-input`) take an explicit `size` of this field first, then their own
`defaults.<control>.size`, then `defaults.field.size`.

Every property of `defaults.field` accepts a plain value or a `Signal`, and `KuiDefaults.set('field', ...)`
changes it at runtime. See [DI defaults](di-defaults.md#reactive-values).

See `docs/di-defaults.md` before adding or changing field-control provider defaults.

### Configurable options

`defaults.field`:

| Option         | Values                                            | Description                                                                                                   |
| -------------- | ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `clearable`    | `boolean`                                         | When true, field controls with clear affordances show a clear button by default.                              |
| `size`         | `'xs' \| 'sm' \| 'md' \| 'lg'`                    | Default `kui-field` size when no local `size` input is provided.                                              |
| `hideErrors`   | `boolean`                                         | Hides automatically rendered Angular Signal Forms error messages by default.                                  |
| `errorMessage` | `(error: ValidationError) => string \| undefined` | Text for a Signal Forms error without a `message`. See [Errors Without A Message](#errors-without-a-message). |

## CSS Classes

- `.kui-input-group`: wraps a native input with field chrome (applied automatically by `kui-field`
  when it detects `kuiFieldAffix` / `kuiFieldAffixIcon` / `kuiFieldAction` content)
- `kuiFieldAffix` (`.kui-field-affix` / `.kui-affix`): prefix or suffix text directive
- `kuiFieldAffixIcon` (`.kui-field-affix-icon` / `.kui-affix-icon`): decorative leading or trailing icon directive
- `kuiFieldAction` (`.kui-field-action`): inline field action button directive
- `.kui-field-spinner` / `.kui-affix-spinner`: inline loading indicator
- `.kui-field-message` / `.kui-field__message`: rich hint/error row
- `.kui-field-message-icon` / `.kui-field__message-icon`: icon inside a rich message
- `.kui-field-message--hint` / `.kui-field__message--hint`: hint-colored rich message
- `.kui-field-message--error` / `.kui-field__message--error`: error-colored rich message

<!-- geometry-tokens:begin -->

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                         | Default              | Controls              |
| ----------------------------- | -------------------- | --------------------- |
| `--kui-field-label-gap`       | `--kui-space-1`      | Label gap             |
| `--kui-field-label-row-gap`   | `--kui-space-1`      | Label row gap         |
| `--kui-field-affix-font-size` | `--kui-text-sm-size` | Affix font size       |
| `--kui-field-spinner-radius`  | `--kui-radius-full`  | Spinner corner radius |

<!-- geometry-tokens:end -->
