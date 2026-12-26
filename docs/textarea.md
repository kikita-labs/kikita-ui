# Textarea

`kuiTextarea` applies Kikita UI multiline control styling to native `textarea` elements.

## Import

```ts
import { KuiTextarea } from '@kikita-labs/ui';
```

## Usage

```html
<kui-field label="Notes" hint="Internal project note">
  <textarea kuiTextarea rows="4" placeholder="Write a note"></textarea>
</kui-field>
```

## Signal Forms

Use Angular Signal Forms `[formField]` on the same native textarea:

```html
<kui-field label="Description" hint="Short project description">
  <textarea kuiTextarea [formField]="profileForm.description"></textarea>
</kui-field>
```

`kuiTextarea` owns visual styling and ARIA description wiring through `kui-field`. Angular Signal
Forms owns the value, disabled state, touched/dirty state, and validation pipeline. When projected
inside `kui-field`, the field wrapper reads the descendant `[formField]` and infers the required
marker and first error message from Angular Signal Forms metadata.

## Auto Height

The browser can grow the control with its text, so `kuiTextarea` has no input for it:

```html
<kui-field label="Comment">
  <textarea kuiTextarea class="auto-height"></textarea>
</kui-field>
```

```css
.auto-height {
  field-sizing: content;
  min-block-size: 5rem;
  max-block-size: 12rem;
  resize: none;
}
```

The text scrolls after `max-block-size`. `field-sizing: content` ignores the `rows` attribute, so set the
smallest height with `min-block-size`. It works in Chrome and Edge 123, Safari 26.2 and Firefox 152; see
[field-sizing](https://developer.mozilla.org/docs/Web/CSS/Reference/Properties/field-sizing). An older
browser ignores it and keeps the fixed height; leave out `resize: none` if your users have one.

To cover older browsers as well, use the directive of `@angular/cdk`, which is already a peer dependency,
instead of the CSS:

```ts
import { CdkTextareaAutosize } from '@angular/cdk/text-field';
```

```html
<textarea kuiTextarea cdkTextareaAutosize cdkAutosizeMinRows="3" cdkAutosizeMaxRows="8"></textarea>
```

## Inputs

- `size`: `xs | sm | md | lg`. Without it: the `size` set on the parent `kui-field`, then
  `defaults.textarea.size`, then the size the field resolved from its own defaults, then the global
  `defaults.size`, then `md`
- `invalid`: marks the textarea invalid outside a field error state
- `id`: explicit id override

<!-- geometry-tokens:begin -->

## Provider Defaults

Set `defaults.textarea` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    textarea: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    textarea: {/* options below */},
  }),
];
```

| Option | Values                         | Description                                                       |
| ------ | ------------------------------ | ----------------------------------------------------------------- |
| `size` | `'xs' \| 'sm' \| 'md' \| 'lg'` | Component size. Takes precedence over the global `defaults.size`. |

Each option resolves as `local input > defaults.textarea.<option> > built-in default`; a `size` set on the parent `kui-field` wins over `defaults.textarea.size`. See [DI defaults](di-defaults.md#global-control-size).

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                          | Default         | Controls       |
| ------------------------------ | --------------- | -------------- |
| `--kui-textarea-padding-block` | `--kui-space-3` | Padding, block |

<!-- geometry-tokens:end -->
