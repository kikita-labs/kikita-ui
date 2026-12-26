# Radio

`kuiRadio` applies Kikita UI radio styling to native radio inputs.

## Import

```ts
import { KuiRadio, KuiRadioGroup } from '@kikita-labs/ui';
```

## Usage

```html
<kui-field label="Plan" hint="Choose a billing plan">
  <div kuiRadioGroup>
    <label>
      <input kuiRadio type="radio" name="plan" value="starter" />
      Starter
    </label>
    <label>
      <input kuiRadio type="radio" name="plan" value="pro" />
      Pro
    </label>
  </div>
</kui-field>
```

Use a shared native `name` for mutually exclusive radio choices. Use `kui-field` for the
field-level label, hint, error, and description wiring; keep native labels for each option.

## Radio Group

Put `kuiRadioGroup` on the element around the radios. It has no inputs and no value: the native `name` or
`[formField]` of the radios already gives one choice and the arrow keys. It sets:

- `role="radiogroup"`
- inside `kui-field`: the field label as the name of the group, the hint and the error as its
  description, and `aria-required` / `aria-invalid` from the field. The radios inside then drop their own
  copy of the description, so it is read once.

An `aria-label` or `aria-labelledby` of your own wins. Outside a field, write one:

```html
<div kuiRadioGroup aria-label="Plan">...</div>
```

Without the group, `kui-field` can only connect its label and required marker with the first radio.

## Signal Forms

Use Angular Signal Forms `[formField]` on each native radio input:

```html
<kui-field label="Plan" hint="Choose a billing plan">
  <div kuiRadioGroup>
    <label>
      <input kuiRadio type="radio" value="starter" [formField]="billingForm.plan" />
      Starter
    </label>
    <label>
      <input kuiRadio type="radio" value="pro" [formField]="billingForm.plan" />
      Pro
    </label>
  </div>
</kui-field>
```

## Inputs - `kuiRadio`

- `size`: `xs | sm | md | lg`. Without it: the `size` set on the parent `kui-field`, then
  `defaults.radio.size`, then the size the field resolved from its own defaults, then the global
  `defaults.size`, then `md`
- `invalid`: marks the radio invalid outside a field error state
- `id`: explicit id override

## Provider Defaults

Set `defaults.radio` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    radio: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    radio: {/* options below */},
  }),
];
```

| Option | Values                         | Description                                                       |
| ------ | ------------------------------ | ----------------------------------------------------------------- |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Component size. Takes precedence over the global `defaults.size`. |

Each option resolves as `local input > defaults.radio.<option> > built-in default`; a `size` set on the parent `kui-field` wins over `defaults.radio.size`. See [DI defaults](di-defaults.md#global-control-size).
