# Dialog

Modal overlay opened imperatively via `kuiDialog()`. Built on Angular CDK Overlay.

## Import

```ts
import {
  KUI_DIALOG_CONTEXT,
  KuiButton,
  KuiDialogContext,
  KuiDialogHost,
  kuiDialog,
} from '@kikita-labs/ui';
```

Add the runtime styles once: list `node_modules/@kikita-labs/ui/styles/kikita-ui.css` in the `styles`
of `angular.json`, or import it in the global stylesheet ([Installation](install.md)):

```css
@import '@kikita-labs/ui/styles';
```

## Usage

```ts
// 1. Define the dialog component
@Component({ ... })
export class EditUserDialog implements KuiDialogHost<'saved' | null, UserData> {
  public readonly dialogContext =
    inject<KuiDialogContext<'saved' | null, UserData>>(KUI_DIALOG_CONTEXT);
}

// 2. Create a typed opener in an injection context
export function injectEditUserDialog() {
  return kuiDialog(EditUserDialog, { size: 'md' });
}

// 3. Use in a component
class MyPage {
  private readonly openEditUser = injectEditUserDialog();
  private readonly destroyRef = inject(DestroyRef);

  edit(user: User) {
    this.openEditUser({ userId: user.id })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result === 'saved') this.reload();
      });
  }
}
```

### Closing From Outside

The opener returns a `KuiDialogRef`: the observable of the result that also has `close(result?)`. Use it when
the place that opened the dialog has to close it, for example after a navigation:

```ts
const opened = this.openEditUser(data);
opened.subscribe((result) => this.apply(result));

opened.close();
```

Unsubscribing only stops listening, the dialog stays open.

## Dialog Component Contract

```ts
@Component({ ... })
export class MyDialog implements KuiDialogHost<TResult, TData> {
  public readonly dialogContext =
    inject<KuiDialogContext<TResult, TData>>(KUI_DIALOG_CONTEXT);
}
```

`dialogContext` provides:

| Member       | Type                         | Description                                                                                                                                                                                 |
| ------------ | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`       | `TData`                      | Data passed via `kuiDialog()(data)`.                                                                                                                                                        |
| `closable`   | `boolean`                    | Mirrors {@link KuiDialogConfig.closable}. The close button itself is rendered automatically by the container — this is exposed for informational use only (e.g. adjusting your own layout). |
| `appearance` | `KuiDialogAppearance`        | Visual intent for `.kui-dialog-icon`.                                                                                                                                                       |
| `close(r?)`  | `(result?: TResult) => void` | Close the dialog, optionally with result.                                                                                                                                                   |

## KuiDialogConfig

The public `kuiDialog()` factory excludes `data` from its config argument. Pass typed data to
the opener it returns, for example `openEditUser({ userId: user.id })`. The `data` option in
`KuiDialogConfig` is used by the low-level dialog service.

| Option        | Type                  | Default     | Description                                                              |
| ------------- | --------------------- | ----------- | ------------------------------------------------------------------------ |
| `data`        | `TData`               | `undefined` | Low-level service option; not accepted by `kuiDialog()` config.          |
| `size`        | `KuiDialogSize`       | `'md'`      | Panel width preset.                                                      |
| `appearance`  | `KuiDialogAppearance` | `'default'` | Colors `.kui-dialog-icon` via CSS variable.                              |
| `dismissable` | `boolean`             | `true`      | Allow Escape and backdrop-click to close.                                |
| `closable`    | `boolean`             | `true`      | Render the close button, top-right of the panel.                         |
| `panelClass`  | `string \| string[]`  | -           | Class for the overlay element, for example to set tokens for one dialog. |

## KuiDialogSize

| Value        | Width                                                            |
| ------------ | ---------------------------------------------------------------- |
| `auto`       | `auto`, `min-width: 320px`                                       |
| `sm`         | 400 px                                                           |
| `md`         | 560 px                                                           |
| `lg`         | 720 px                                                           |
| `fullscreen` | Fills the viewport; removes the panel border, radius, and shadow |

## KuiDialogAppearance

| Value     | Icon color                      |
| --------- | ------------------------------- |
| `default` | `currentColor`                  |
| `danger`  | `var(--kui-color-danger-fill)`  |
| `warning` | `var(--kui-color-warning-fill)` |

## CSS Structure

The dialog container renders the backdrop, panel, and — when `closable: true` — the
`.kui-dialog-close` button itself, absolutely positioned top-right of the panel. Your dialog
component only needs to supply the header/body/footer content:

```html
<div class="kui-dialog-backdrop">
  <div class="kui-dialog kui-dialog--md" role="dialog" aria-modal="true">
    <!-- Your component's content, projected here: -->
    <div class="kui-dialog-header">
      <!-- Optional icon slot: add class="kui-dialog-icon" to your SVG. -->
      <svg class="kui-dialog-icon" aria-hidden="true"></svg>
      <h2 class="kui-dialog-title">Title</h2>
    </div>
    <div class="kui-dialog-body">Content</div>
    <div class="kui-dialog-footer">Actions</div>
    <!-- Rendered automatically by the container, not by your template: -->
    <button class="kui-dialog-close" aria-label="Close">
      <kui-icon name="x" />
    </button>
  </div>
</div>
```

The header reserves space on its right edge (via `.kui-dialog:has(> .kui-dialog-close)

> .kui-dialog-header`) so a long, wrapping title never runs underneath the button.

If your dialog component's own markup already includes a `.kui-dialog-close` element (older
manual markup), the container detects it and skips rendering its own button rather than showing
two. New dialog components should not render `.kui-dialog-close` themselves — let the container
handle it via `closable`.

### `.kui-dialog-icon`

Place an SVG or icon before `.kui-dialog-title` inside `.kui-dialog-header`.
Its `color` is controlled by `--kui-dialog-icon-color`, which is set
automatically from `appearance`. Size is fixed at 20 x 20 px.

## CSS Tokens

| Token                         | Default                             |
| ----------------------------- | ----------------------------------- |
| `--kui-dialog-bg`             | `var(--kui-color-surface-elevated)` |
| `--kui-dialog-border`         | `var(--kui-color-border)`           |
| `--kui-dialog-radius`         | `var(--kui-radius-lg)`              |
| `--kui-dialog-shadow`         | `var(--kui-shadow-lg)`              |
| `--kui-dialog-backdrop`       | `var(--kui-color-scrim)`            |
| `--kui-dialog-padding-x`      | `var(--kui-space-6)`                |
| `--kui-dialog-padding-y`      | `var(--kui-space-4)`                |
| `--kui-dialog-title-size`     | `var(--kui-text-lg-size)`           |
| `--kui-dialog-icon-color`     | set by `data-kui-appearance` attr   |
| `--kui-dialog-close-offset-x` | `var(--kui-dialog-padding-x)`       |
| `--kui-dialog-close-offset-y` | `var(--kui-dialog-padding-y)`       |

## Animations

- Open: `kui-dialog-in` (200 ms) and `kui-bd-in` (200 ms), scale 0.95 to 1 plus opacity.
- Close: `kui-dialog-out` (150 ms) and `kui-bd-out` (150 ms).
- `prefers-reduced-motion`: opacity only, no scale.

## Provider Defaults

Set `defaults.dialog` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    dialog: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    dialog: {/* options below */},
  }),
];
```

| Option        | Values                                           | Description                                                                                                          |
| ------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| `closable`    | `boolean`                                        | Shows the close button in the header.                                                                                |
| `size`        | `'auto' \| 'sm' \| 'md' \| 'lg' \| 'fullscreen'` | Dialog width preset.                                                                                                 |
| `appearance`  | `'default' \| 'danger' \| 'warning'`             | Visual intent of the dialog.                                                                                         |
| `dismissable` | `boolean`                                        | Closes the dialog on Escape and on a backdrop click.                                                                 |
| `closeIcon`   | `KuiIconGlyph`                                   | Icon of the close button. Takes precedence over `defaults.icons.close`. See [Structural Icons](structural-icons.md). |

Each option resolves as `local input > defaults.dialog.<option> > built-in default`. See [DI defaults](di-defaults.md).

## Accessibility

- `role="dialog"` and `aria-modal="true"` are set on the panel.
- The panel uses `aria-labelledby` when `.kui-dialog-title` exists.
- The panel falls back to `aria-label="Dialog"` when no title is present.
- Focus is trapped inside the dialog via CDK `cdkTrapFocus`.
- Focus returns to the opener after the dialog closes.
- Escape closes when `dismissable: true`.
- Backdrop dismissal only applies when the pointer interaction starts on the backdrop;
  selecting text or dragging from inside the panel cannot dismiss the dialog.
- Page scroll is blocked via CDK block scroll strategy while open.

## Confirm

Pre-built confirmation dialog. No custom component required.

```ts
class MyPage {
  private readonly confirm = kuiConfirm();
  private readonly destroyRef = inject(DestroyRef);

  delete(id: string) {
    this.confirm({
      title: 'Delete record?',
      message: 'This action cannot be undone.',
      appearance: 'danger',
      confirmLabel: 'Delete',
    })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((ok) => {
        if (ok) this.deleteItem(id);
      });
  }

  private deleteItem(id: string): void {
    // Call the API and refresh the list.
  }
}
```

`kuiConfirm()` always sets `dismissable: false` and `closable: false`; the user
must choose. It returns a `KuiDialogRef<boolean>` observable where `true` means confirmed and
`false` means cancelled.

### Asynchronous Confirm

Give `onConfirm` when the confirmed action takes time. The dialog stays open until the action is over:

```ts
delete(id: string) {
  this.confirm({
    title: 'Delete record?',
    appearance: 'danger',
    confirmLabel: 'Delete',
    onConfirm: () =>
      this.api.delete(id).pipe(
        catchError(() => {
          this.toast.open({ title: 'The record was not deleted', appearance: 'danger' });
          return of(false);
        }),
      ),
  })
    .pipe(takeUntilDestroyed(this.destroyRef))
    .subscribe((ok) => {
      if (ok) this.reload();
    });
}
```

- It may return nothing, a boolean, a promise or an observable. The dialog waits for the promise, or for the
  observable to complete.
- While it runs, the confirm button is busy, the cancel button is disabled, and the focus stays in the dialog.
- Success closes the dialog with `true`. `false` (the last value of an observable) keeps it open and makes it
  usable again, with the focus on the confirm button.
- An error also keeps it open and goes to Angular's `ErrorHandler`. The dialog shows no error text, so tell
  the user, for example with a toast.
- Closing the dialog through its `KuiDialogRef` unsubscribes from the observable. A promise cannot be
  cancelled; its outcome is ignored.

### KuiConfirmConfig

| Option         | Type                                                               | Default     | Description                              |
| -------------- | ------------------------------------------------------------------ | ----------- | ---------------------------------------- |
| `title`        | `string`                                                           | required    | Header text.                             |
| `message`      | `string`                                                           | `undefined` | Body text.                               |
| `appearance`   | `KuiDialogAppearance`                                              | `'default'` | Icon color and button tone.              |
| `confirmLabel` | `string`                                                           | `'OK'`      | Confirm button label.                    |
| `cancelLabel`  | `string`                                                           | `'Cancel'`  | Cancel button label.                     |
| `onConfirm`    | `() => void \| boolean \| Promise<unknown> \| Observable<unknown>` | `undefined` | Work to finish before the dialog closes. |

## Public API

| Symbol                | Description                             |
| --------------------- | --------------------------------------- |
| `kuiDialog()`         | Inject-function factory primary entry.  |
| `kuiConfirm()`        | Pre-built confirmation dialog.          |
| `KuiDialogHost`       | Interface for dialog components.        |
| `KuiDialogContext`    | Data and close callback.                |
| `KUI_DIALOG_CONTEXT`  | Injection token for `KuiDialogContext`. |
| `KuiDialogConfig`     | Options passed to `kuiDialog()`.        |
| `KuiDialogSize`       | Width preset union type.                |
| `KuiDialogAppearance` | Visual intent union type.               |
| `KuiConfirmConfig`    | Options passed to `kuiConfirm()`.       |
| `KuiDialogRef`        | Open dialog: its result and `close()`.  |

<!-- color-tokens:begin -->

## Color Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the semantic role in the Default column.

| Token                            | Default                      | Controls                |
| -------------------------------- | ---------------------------- | ----------------------- |
| `--kui-dialog-color`             | `--kui-color-text`           | Color                   |
| `--kui-dialog-header-border`     | `--kui-color-border`         | Header border color     |
| `--kui-dialog-title-color`       | `--kui-color-text`           | Title color             |
| `--kui-dialog-close-color`       | `--kui-color-text-secondary` | Close color             |
| `--kui-dialog-close-bg-hover`    | `--kui-color-state-hover`    | Close background, hover |
| `--kui-dialog-close-color-hover` | `--kui-color-text`           | Close color, hover      |
| `--kui-dialog-body-color`        | `--kui-color-text`           | Body color              |
| `--kui-dialog-footer-border`     | `--kui-color-border`         | Footer border color     |

<!-- color-tokens:end -->

<!-- geometry-tokens:begin -->

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                         | Default              | Controls                               |
| ----------------------------- | -------------------- | -------------------------------------- |
| `--kui-dialog-header-gap`     | `--kui-space-3`      | Header gap                             |
| `--kui-dialog-close-radius`   | `--kui-radius-sm`    | Close corner radius                    |
| `--kui-dialog-body-font-size` | `--kui-text-sm-size` | Body font size                         |
| `--kui-dialog-footer-gap`     | `--kui-space-2`      | Footer gap                             |
| `--kui-dialog-min-width-auto` | `320px`              | Minimum width of the auto-sized dialog |
| `--kui-dialog-icon-size`      | `20px`               | Header icon slot size                  |
| `--kui-dialog-close-size`     | `28px`               | Close button size                      |

<!-- geometry-tokens:end -->
