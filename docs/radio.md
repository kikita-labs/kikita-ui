# Radio

`kuiRadio` applies Kikita UI radio styling to native radio inputs.

## Import

```ts
import { KuiRadio } from '@kikita-labs/ui';
```

## Usage

```html
<kui-field label="Plan" hint="Choose a billing plan">
  <div role="radiogroup">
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
field-level label, hint, error, and description wiring; keep native labels for each option. Only the
first radio takes the id the field label points at.

## Signal Forms

Use Angular Signal Forms `[formField]` on each native radio input:

```html
<kui-field label="Plan" hint="Choose a billing plan">
  <label>
    <input kuiRadio type="radio" name="plan" value="pro" [formField]="billingForm.plan" />
    Pro
  </label>
</kui-field>
```

## Inputs

- `size`: `xs | sm | md | lg`; defaults to the parent `kui-field` size, then
  `provideKikitaUi({ defaults.size })`, then `md`
- `invalid`: marks the radio invalid outside a field error state
- `id`: explicit id override

## Provider Defaults

Set `defaults.radio` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    radio: {
      /* options below */
    },
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    radio: {
      /* options below */
    },
  }),
];
```

| Option | Values                         | Description                                                       |
| ------ | ------------------------------ | ----------------------------------------------------------------- |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Component size. Takes precedence over the global `defaults.size`. |

Each option resolves as `local input > defaults.radio.<option> > built-in default`. See [DI defaults](di-defaults.md).
