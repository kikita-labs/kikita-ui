# Popover

Floating content panel anchored to a trigger element. Unlike Tooltip (text only, hover), Popover supports interactive content and both click and hover triggers. Unlike Dropdown (listbox structure), Popover is a free-content slot.

## Import

```ts
import { KuiButton, KuiPopover, KuiPopoverFor } from '@kikita-labs/ui';
```

Add the runtime styles once: list `node_modules/@kikita-labs/ui/styles/kikita-ui.css` in the `styles`
of `angular.json`, or import it in the global stylesheet ([Installation](install.md)):

```css
@import '@kikita-labs/ui/styles';
```

## Usage

```html
<button [kuiPopoverFor]="myPop" kuiButton>Open</button>

<kui-popover #myPop placement="bottom" [arrow]="true" ariaLabel="Details">
  <div class="kui-popover-title">Title</div>
  <div class="kui-popover-desc">Supporting text.</div>
</kui-popover>
```

## With action buttons

```html
<button [kuiPopoverFor]="confirmPop" kuiButton appearance="danger">Delete</button>

<kui-popover #confirmPop placement="bottom" align="start" [arrow]="true" ariaLabel="Delete record">
  <div class="kui-popover-title">Delete record?</div>
  <div class="kui-popover-desc" style="margin-bottom: 12px">This cannot be undone.</div>
  <div style="display: flex; gap: 8px; justify-content: flex-end">
    <button kuiButton shape="outline" size="sm" (click)="confirmPop.close()">Cancel</button>
    <button kuiButton appearance="danger" size="sm" (click)="delete()">Delete</button>
  </div>
</kui-popover>
```

## Hover trigger

```html
<button [kuiPopoverFor]="hoverPop" kuiButton>Hover me</button>

<kui-popover #hoverPop placement="top" triggerType="hover" [arrow]="true" ariaLabel="Hover details">
  <div class="kui-popover-desc">Opens on hover. Mouse can travel to the panel.</div>
</kui-popover>
```

## KuiPopover inputs

| Input         | Type                    | Default                 | Description                                                                                             |
| ------------- | ----------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------- |
| `placement`   | `KuiPopoverPlacement`   | `'bottom'`              | Preferred side. Auto-flips to fit in viewport.                                                          |
| `align`       | `KuiPopoverAlign`       | `'center'`              | Alignment along the anchor edge.                                                                        |
| `arrow`       | `boolean`               | `false`                 | Show the arrow caret pointing to the anchor.                                                            |
| `triggerType` | `KuiPopoverTriggerType` | `'click'`               | `click`: toggle on click, close on outside click/ESC. `hover`: open on mouseenter, close on mouseleave. |
| `ariaLabel`   | `string`                | `popover.label` message | Accessible name for the `role="dialog"` panel. Prefer content-specific text.                            |
| `hoverDelay`  | `number`                | `100`                   | Delay (ms) before closing on mouseleave; lets the mouse travel to the panel.                            |
| `offset`      | `number`                | `8`                     | Gap in px between anchor and panel. Arrow adds 6 px automatically.                                      |
| `trapFocus`   | `boolean`               | `false`                 | Trap focus inside the panel and auto-focus the first focusable element on open.                         |
| `open`        | `boolean` (model)       | `false`                 | Whether the popover is open. Two-way: write `true` or `false` to open or close it from code.            |

## KuiPopoverFor

Add `[kuiPopoverFor]="ref"` to any element to make it a trigger. Sets `aria-expanded` and `aria-haspopup="dialog"` automatically.

## Types

```ts
type KuiPopoverPlacement = 'top' | 'bottom' | 'left' | 'right';
type KuiPopoverAlign = 'start' | 'center' | 'end';
type KuiPopoverTriggerType = 'click' | 'hover';
```

## Positions

```text
top-start    top-center    top-end
left-start                right-start
left-center   [anchor]    right-center
left-end                  right-end
bottom-start bottom-center bottom-end   <- default
```

12 positions total. A panel that does not fit moves to another one, see **Fallback** under [Behaviour](#behaviour).

## Content helpers

Optional CSS class names for common layouts:

| Class                | Description                                 |
| -------------------- | ------------------------------------------- |
| `.kui-popover-title` | Semi-bold sm text, `margin-bottom: space-2` |
| `.kui-popover-desc`  | Secondary sm text, line-height 1.55         |

All other layout (buttons, forms, images) is developer-provided via `<ng-content>`.

## CSS custom properties

| Token                      | Default                        | Description                                        |
| -------------------------- | ------------------------------ | -------------------------------------------------- |
| `--kui-popover-bg`         | `--kui-color-surface-elevated` | Panel background                                   |
| `--kui-popover-border`     | `--kui-color-border`           | Border colour                                      |
| `--kui-popover-radius`     | `--kui-radius-lg`              | Corner radius                                      |
| `--kui-popover-shadow`     | `--kui-shadow-lg`              | Drop shadow                                        |
| `--kui-popover-padding-x`  | `--kui-space-4`                | Horizontal padding                                 |
| `--kui-popover-padding-y`  | `--kui-space-4`                | Vertical padding                                   |
| `--kui-popover-min-width`  | `160px`                        | Minimum panel width                                |
| `--kui-popover-max-width`  | `320px`                        | Maximum panel width                                |
| `--kui-popover-max-height` | not set                        | Maximum panel height; the free space limits it too |
| `--kui-popover-arrow-size` | `10px`                         | Arrow caret size                                   |
| `--kui-z-popover`          | `400`                          | z-index in browsers without the Popover API        |

## Behaviour

- **Click mode:** trigger click toggles open/closed. Click outside or ESC closes. Focus returns to the trigger unless the user already moved it elsewhere.
- **From code:** `[(open)]` opens the panel at its `[kuiPopoverFor]` trigger: the one used last, or the first one. Without a trigger call `openFor(element)`.
- **Hover mode:** `mouseenter` on trigger opens. `mouseleave` starts a `hoverDelay` timer. Mouse entering the panel cancels the timer. `mouseleave` on the panel closes.
- **Fallback:** a panel that fits at its `placement` and `align` stays there. Otherwise `top` and `bottom` take another alignment (the opposite one, then `center`; a centered panel tries `start`, then `end`) and flip to the opposite side. `left` and `right` flip to the opposite side, or go below the trigger, then above it, when neither side has room. A panel that fits at no alignment moves sideways to stay 8 px inside the screen; one that cannot get as narrow as the screen keeps its start edge in reach. `data-side`, `data-align`, the arrow and the height limit follow the position in use. In right-to-left layouts only the flip to the opposite side applies.
- **Height:** the panel is limited to the free space on its side of the trigger (but not below 120 px) and to `--kui-popover-max-height`. Only a panel limited this way scrolls its content; the arrow stays in place. The space is measured on open, on a new position, and on scroll and resize of the page.
- **No backdrop:** click anywhere outside the panel closes it via document `mousedown` listener.
- **Scroll tracking:** shared floating-panel dismissal reapplies position on scroll/viewport resize and closes if the anchor scrolls fully off-screen.
- **Animations:** entry 160 ms ease-out (slide 5 px + fade), exit 120 ms ease-in (slide 4 px + fade). Direction matches `data-side` attribute. `prefers-reduced-motion`: opacity only.
- **Accessibility:** `role="dialog"` and `aria-label` on panel, `aria-expanded` on trigger, ESC returns focus to trigger. Content that scrolls is a tab stop, so the arrow keys can scroll it. Override `ariaLabel` with content-specific text when possible.

## Architecture

`KuiPopover` lazily creates a CDK overlay on `openFor()` and disposes it after the exit animation completes. The `[kuiPopoverFor]` directive wires click/hover events on the trigger element and passes `element.nativeElement` to `openFor()`. Position changes from CDK update `data-side`/`data-align` attributes driving animation and arrow direction.

<!-- color-tokens:begin -->

## Color Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the semantic role in the Default column.

| Token                            | Default                      | Controls                               |
| -------------------------------- | ---------------------------- | -------------------------------------- |
| `--kui-popover-color`            | `--kui-color-text`           | Color                                  |
| `--kui-popover-title-color`      | `--kui-color-text`           | Title color                            |
| `--kui-popover-desc-color`       | `--kui-color-text-secondary` | Desc color                             |
| `--kui-popover-focus-ring-color` | `--kui-color-focus`          | Focus ring color of scrollable content |

<!-- color-tokens:end -->

<!-- geometry-tokens:begin -->

## Provider Defaults

Set `defaults.popover` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    popover: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    popover: {/* options below */},
  }),
];
```

| Option        | Values                                   | Description                                                                                |
| ------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------ |
| `placement`   | `'top' \| 'bottom' \| 'left' \| 'right'` | Preferred side of the anchor. The overlay flips to the opposite side when it does not fit. |
| `offset`      | `number`                                 | Gap in px between the anchor and the overlay panel.                                        |
| `align`       | `'start' \| 'center' \| 'end'`           | Alignment along the anchor edge.                                                           |
| `arrow`       | `boolean`                                | Shows the arrow caret pointing to the anchor.                                              |
| `triggerType` | `'click' \| 'hover'`                     | Whether the popover opens on `click` or on `hover`.                                        |
| `hoverDelay`  | `number`                                 | Delay in ms before a hover popover closes after the pointer leaves.                        |

Each option resolves as `local input > defaults.popover.<option> > built-in default`. See [DI defaults](di-defaults.md).

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                           | Default              | Controls        |
| ------------------------------- | -------------------- | --------------- |
| `--kui-popover-title-font-size` | `--kui-text-sm-size` | Title font size |
| `--kui-popover-desc-font-size`  | `--kui-text-sm-size` | Desc font size  |

<!-- geometry-tokens:end -->
