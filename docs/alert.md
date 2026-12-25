# Alert

Inline notification embedded in the page content flow. Unlike `kuiToast()`, `kui-alert` does not
float above the interface, does not self-dismiss on a timer, and does not require a
`document.body` region -- it renders directly next to the content it relates to.

## Import

```ts
import { KuiAlert } from '@kikita-labs/ui';

// Only if you need custom content -- see "Custom content" below.
import { KuiAlertActions, KuiAlertIcon, KuiAlertMessage, KuiAlertTitle } from '@kikita-labs/ui';
```

Add the runtime styles once: list `node_modules/@kikita-labs/ui/styles/kikita-ui.css` in the `styles`
of `angular.json`, or import it in the global stylesheet ([Installation](install.md)):

```css
@import '@kikita-labs/ui/styles';
```

## Usage

```html
<kui-alert
  appearance="warning"
  title="Session expiring"
  message="Your access token expires in 3 days -- renew it in advance."
  actionLabel="Renew"
  (action)="renewSession()"
  (closed)="dismissed.set(true)"
/>
```

`kui-alert` is a controlled component: it never removes itself from the DOM. `(closed)` only
notifies the consumer when the close button is clicked, the same pattern `[kuiChip]`'s `(removed)`
uses -- conditionally render the alert (e.g. `@if (!dismissed())`) to actually hide it.

```ts
protected readonly dismissed = signal(false);
```

```html
@if (!dismissed()) {
<kui-alert message="Draft saved." (closed)="dismissed.set(true)" />
}
```

At least one of `title`/`message`/a projected `[kuiAlertMessage]` should be set.

## Custom content

`title`/`message`/`actionLabel` cover the common plain-text case. For richer content, project
`[kuiAlertTitle]`, `[kuiAlertIcon]`, `[kuiAlertMessage]`, or `[kuiAlertActions]` instead -- the
same shorthand-input-or-projected-content pattern `kui-empty-state` uses for its icon/actions
slots. A projected slot always takes over its area entirely; it is not merged with the matching
input, and the matching input is ignored when a slot is projected.

```html
<kui-alert appearance="danger" (closed)="dismissed.set(true)">
  <kui-icon kuiAlertIcon name="cloud-off" />
  <span kuiAlertTitle>Upload failed <span kuiBadge appearance="danger">retrying</span></span>
  <p kuiAlertMessage>Check your connection and <a href="/retry">try again</a>.</p>
  <div kuiAlertActions>
    <button kuiButton shape="ghost" size="xs" (click)="retry()">Retry</button>
    <button kuiButton shape="ghost" size="xs" (click)="dismiss()">Dismiss</button>
  </div>
</kui-alert>
```

- `[kuiAlertTitle]` replaces the plain `title` string with arbitrary markup (a badge, an icon,
  inline formatting) when the title needs more than plain text.
- `[kuiAlertIcon]` replaces the built-in severity icon. Unlike the built-in icon (hidden for
  `neutral` and governed by `showIcon`), a projected icon always renders -- an explicit custom icon
  is always intentional. It inherits `--kui-alert-icon-color` via an inline style, the same way the
  built-in icon does.
- `[kuiAlertMessage]` replaces the plain `message` string with arbitrary markup (links, lists,
  inline formatting). `title` still renders normally alongside it.
- `[kuiAlertActions]` replaces the single ghost `actionLabel` button with one or more custom
  controls (multiple buttons, a link, a non-`kuiButton` control). Buttons using `kuiButton` inside
  it automatically pick up the same appearance-tinted ghost color and hover state as the built-in
  action button.

## Message-only

```html
<kui-alert message="This is how Alert renders with only message set." />
```

## Banner variant

```html
<kui-alert appearance="info" banner message="We updated the terms of service." />
```

`banner` stretches the alert to the full width of its container and removes the corner radius --
use it for a system-wide message that sits above the page content, not for an alert that lives
next to a specific piece of content. It also drops the side/top border down to a single
`border-bottom` seam (it reads as a bar, not a boxed card); stacking several banners in a column
gives each one a shared 1px line between them.

## API

| Input         | Type                               | Default               | Description                                                                                                                                                            |
| ------------- | ---------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `appearance`  | `KuiAlertAppearance`               | `'neutral'`           | Semantic type. Same five values as `KuiToastAppearance`.                                                                                                               |
| `shape`       | `KuiAlertShape`                    | `'soft'`              | Visual weight. Uses the `KuiButtonShape` vocabulary (`soft`/`outline`/`solid`).                                                                                        |
| `size`        | `KuiAlertSize`                     | `'md'`                | Padding/gap density. Resolves the local input, then the root `defaults.size` (`sm`/`md` only), then `md`.                                                              |
| `banner`      | `boolean`                          | `false`               | Stretches the alert full-width and removes corner radius.                                                                                                              |
| `title`       | `string`                           | -                     | Optional single-line heading. Ignored when `[kuiAlertTitle]` is projected.                                                                                             |
| `message`     | `string`                           | -                     | Optional supporting text below the title. Ignored when `[kuiAlertMessage]` is projected.                                                                               |
| `showIcon`    | `boolean`                          | `true`                | Shows the built-in appearance icon. `neutral` never shows one regardless of this value. Ignored when `[kuiAlertIcon]` is projected -- a projected icon always renders. |
| `closable`    | `boolean`                          | `true`                | Shows the close button and enables `(closed)`.                                                                                                                         |
| `live`        | `'assertive' \| 'polite' \| 'off'` | by appearance         | How a screen reader announces the alert. `off` is for an alert that is part of the page from the start.                                                                |
| `closeLabel`  | `string`                           | `alert.close` message | Accessible label for the close button.                                                                                                                                 |
| `actionLabel` | `string`                           | -                     | Label for the inline ghost action button. Ignored when `[kuiAlertActions]` is projected.                                                                               |

| Output   | Payload | Description                                                                               |
| -------- | ------- | ----------------------------------------------------------------------------------------- |
| `action` | `void`  | Fires when the action button is clicked. Not emitted for a projected `[kuiAlertActions]`. |
| `closed` | `void`  | Fires when the close button is clicked. Does not remove the alert.                        |

## Appearances and icons

Icon mapping is reused from `kuiToast()` so Alert and Toast speak the same visual language:

| Value     | Icon (Lucide)    |
| --------- | ---------------- |
| `neutral` | none             |
| `info`    | `info`           |
| `success` | `circle-check`   |
| `warning` | `triangle-alert` |
| `danger`  | `circle-x`       |

The severity icon and the close glyph are structural icons: synchronous icon data drawn as an inline
`<svg>`, the same pattern `kuiToast()` uses for its own chrome, rather than the async, name-resolved
`kui-icon`. The glyph shapes match their Lucide namesakes; nothing depends on a network fetch or waits
past hydration to appear. Replace them with `defaults.icons.statusInfo`, `statusSuccess`,
`statusWarning`, `statusDanger` and `close`, or `defaults.alert.closeIcon`; see
[Structural Icons](structural-icons.md).

The built-in icon box is 16px on `size="sm"` and 18px on `size="md"`.

The inline ghost action button reads in the appearance's own `--kui-color-{appearance}-soft-text`
tone instead of the generic ghost color (overridden to `on-fill` on `shape="solid"` for contrast),
so it visually matches the alert it belongs to.

## Shapes

`shape` reuses `KuiButtonShape`'s naming, restricted to the three that make sense for a static
surface:

- `soft` (default) -- tinted background, tinted border, saturated icon.
- `outline` -- transparent background, saturated border, saturated icon.
- `solid` -- saturated fill background, `on-fill` text/icon/action for contrast. The message uses
  the same `on-fill` tone as the title instead of a dimmed secondary tone, to guarantee 4.5:1
  contrast on a saturated fill.

`neutral` does not have its own semantic color scale; it maps to the surface/border tokens instead
of `{appearance}-soft-*`:

| Shape     | `neutral` background         | `neutral` border            |
| --------- | ---------------------------- | --------------------------- |
| `soft`    | `--kui-color-surface-sunken` | `--kui-color-border`        |
| `outline` | `transparent`                | `--kui-color-border-strong` |
| `solid`   | `--kui-color-border-strong`  | `transparent`               |

## Provider Defaults

Set `defaults.alert` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    alert: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    alert: {/* options below */},
  }),
];
```

| Option      | Values                           | Description                                                                                                          |
| ----------- | -------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `size`      | `'sm' \| 'md'`                   | Component size. Takes precedence over the global `defaults.size`.                                                    |
| `shape`     | `'soft' \| 'outline' \| 'solid'` | Default shape.                                                                                                       |
| `showIcon`  | `boolean`                        | Shows the leading status icon.                                                                                       |
| `closable`  | `boolean`                        | Shows the close button.                                                                                              |
| `closeIcon` | `KuiIconGlyph`                   | Icon of the close button. Takes precedence over `defaults.icons.close`. See [Structural Icons](structural-icons.md). |

Each option resolves as `local input > defaults.alert.<option> > built-in default`. See [DI defaults](di-defaults.md).

## Accessibility

- `role="alert"` + `aria-live="assertive"` + `aria-atomic="true"` only for `appearance="danger"`
  (genuinely urgent). Every other appearance uses `role="status"` + `aria-live="polite"` +
  `aria-atomic="true"` -- the same split `kuiToast()` uses, so a screen reader is not interrupted
  by routine info/success/warning alerts. `live` overrides the choice: `assertive` gives
  `role="alert"`, `polite` gives `role="status"`, `off` gives `role="note"` without an announcement.
- `kui-alert` itself is not in the tab order; only its real controls (action, close) are
  focusable.
- The close button is a `kuiIconButton` with a required accessible name (`closeLabel`, default
  `"Close notification"`), never an unlabeled icon.
- Severity is never color-only: `info`/`success`/`warning`/`danger` always pair an icon with text;
  `neutral` has no icon because it carries no severity meaning.
- `Escape` does not close `kui-alert` -- it is a static region, not an overlay.

## CSS custom properties

| Token                    | Default (varies by appearance x shape x size)                                                                | Description                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------ | -------------------------------- |
| `--kui-alert-bg`         | `--kui-color-{appearance}-soft-bg` / `-fill` / `transparent`                                                 | Background, depends on `shape`.  |
| `--kui-alert-border`     | `--kui-color-{appearance}-soft-border` / `-fill` / `transparent`                                             | Border, depends on `shape`.      |
| `--kui-alert-icon-color` | `--kui-color-{appearance}-fill`                                                                              | Icon color for `soft`/`outline`. |
| `--kui-alert-fg`         | `--kui-color-<appearance>-on-fill` on `solid` (`--kui-color-neutral-on-fill` for `neutral`), unset otherwise | Text color override for `solid`. |
| `--kui-alert-radius`     | `--kui-radius-md` (`--kui-radius-none` when `banner`)                                                        | Corner radius.                   |
| `--kui-alert-padding-y`  | `--kui-space-3` (`--kui-space-2` on `sm`)                                                                    | Vertical padding.                |
| `--kui-alert-padding-x`  | `--kui-space-4` (`--kui-space-3` on `sm`)                                                                    | Horizontal padding.              |
| `--kui-alert-gap`        | `--kui-space-3` (`--kui-space-2` on `sm`)                                                                    | Gap between icon / body / close. |
| `--kui-alert-message-fg` | `--kui-color-text-secondary` (`on-fill` on `solid`)                                                          | Message text color.              |

## Known gaps

- `title` is optional so a message-only notice does not require an artificial heading.
  See [the preserved design decisions](design-provenance.md).
- The close button's hit target is 28px (`kuiIconButton size="xs"`), below the 44px platform
  recommendation. This is an inherited kit limitation already present in `kuiToast()`, not
  something this component introduces or fixes.
- `/alert` has been reviewed in the browser at desktop width in both light and dark theme with no
  console errors; committed visual regression baselines and a formal assistive-technology review
  are not yet run.

<!-- geometry-tokens:begin -->

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                           | Default                      | Controls          |
| ------------------------------- | ---------------------------- | ----------------- |
| `--kui-alert-title-font-size`   | `--kui-text-sm-size`         | Title font size   |
| `--kui-alert-message-font-size` | `--kui-text-sm-size`         | Message font size |
| `--kui-alert-actions-gap`       | `--kui-space-3`              | Actions gap       |
| `--kui-alert-icon-size`         | `1.125rem` (`1rem` for `sm`) | Status icon size  |

<!-- geometry-tokens:end -->
