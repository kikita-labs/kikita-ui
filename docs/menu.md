# Menu

`kui-menu` is an overlay action menu. Use it for commands such as edit, copy,
archive, delete, or row actions. Do not use it as a value picker; use Select or
Dropdown/Listbox for selection.

## Import

```ts
import { KuiMenu, KuiMenuFor, KuiMenuHeader, KuiMenuItem, KuiSeparator } from '@kikita-labs/ui';
```

Import styles once:

```css
@import '@kikita-labs/ui/styles/kikita-ui.css';
```

## Basic Usage

```html
<button kuiButton type="button" [kuiMenuFor]="actionsMenu">Actions</button>

<kui-menu #actionsMenu ariaLabel="Project actions">
  <button type="button" kuiMenuItem>
    <span class="kui-menu-item__label">Edit</span>
  </button>
  <button type="button" kuiMenuItem>
    <span class="kui-menu-item__label">Copy</span>
  </button>
  <hr kuiSeparator spacing="xs" />
  <button type="button" kuiMenuItem appearance="destructive">
    <span class="kui-menu-item__label">Delete</span>
  </button>
</kui-menu>
```

## Icons And Shortcuts

Icons and shortcut hints are optional projected content. Shortcuts are visual
hints only; they do not bind global keyboard commands.

```html
<button type="button" kuiMenuItem>
  <span class="kui-menu-item__icon" aria-hidden="true">E</span>
  <span class="kui-menu-item__label">Rename</span>
  <span class="kui-menu-item__shortcut">F2</span>
</button>
```

## Group Header

```html
<div kuiMenuHeader>Project</div>
<button type="button" kuiMenuItem>
  <span class="kui-menu-item__label">Archive</span>
</button>
```

## API

### `kui-menu`

| Input       | Type               | Default              | Description                                              |
| ----------- | ------------------ | -------------------- | -------------------------------------------------------- |
| `ariaLabel` | `string`           | `menu.label` message | Accessible name for the menu panel.                      |
| `menuAlign` | `'start' \| 'end'` | `'start'`            | Horizontal alignment relative to the trigger.            |
| `offset`    | `number`           | `4`                  | Pixel gap between trigger and menu panel.                |
| `minWidth`  | `string \| null`   | `null`               | Optional minimum inline size for the visible menu panel. |

### `[kuiMenuFor]`

Wires a native element as the trigger. The directive sets:

- `aria-haspopup="menu"`
- `aria-expanded`
- `aria-controls` only while the overlay panel exists

A trigger without a bound menu gets none of them.

### `button[kuiMenuItem]`, `a[kuiMenuItem]`

| Input        | Type                         | Default     | Description                                                       |
| ------------ | ---------------------------- | ----------- | ----------------------------------------------------------------- |
| `appearance` | `'neutral' \| 'destructive'` | `'neutral'` | Visual item appearance.                                           |
| `disabled`   | `boolean`                    | `false`     | Applies disabled/ARIA-disabled semantics and prevents activation. |

## Provider Defaults

Set `defaults.menu` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    menu: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    menu: {/* options below */},
  }),
];
```

| Option      | Values                                   | Description                                                                                |
| ----------- | ---------------------------------------- | ------------------------------------------------------------------------------------------ |
| `placement` | `'top' \| 'bottom' \| 'left' \| 'right'` | Preferred side of the anchor. The overlay flips to the opposite side when it does not fit. |
| `offset`    | `number`                                 | Gap in px between the anchor and the overlay panel.                                        |
| `menuAlign` | `'start' \| 'end'`                       | Alignment along the trigger edge.                                                          |
| `minWidth`  | `string \| null`                         | Minimum panel width as a CSS length.                                                       |

Each option resolves as `local input > defaults.menu.<option> > built-in default`. See [DI defaults](di-defaults.md).

## Accessibility

- The panel uses `role="menu"`.
- Items use `role="menuitem"`.
- Separators use native `hr[kuiSeparator]`.
- Group headers use `role="presentation"`.
- Disabled items expose `aria-disabled="true"`.
- `ArrowDown` / `ArrowUp` opens from the trigger and focuses first/last item.
- Inside the menu, `ArrowDown`, `ArrowUp`, `Home`, and `End` move focus.
- Typing the first letters of an item moves focus to it.
- `Escape` closes the menu and returns focus to the trigger.
- `Tab` closes the menu and moves on to the element next to the trigger.
- When `prefers-reduced-motion: reduce` is active, closing completes without waiting for an exit
  animation.

## Deferred

Per the Claude Design brief, these are not part of the first Menu primitive:

- nested submenus
- checkbox/radio menu items
- right-click context menu helper

<!-- geometry-tokens:begin -->

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                                | Default              | Controls                |
| ------------------------------------ | -------------------- | ----------------------- |
| `--kui-menu-item-shortcut-font-size` | `--kui-text-xs-size` | Item shortcut font size |

<!-- geometry-tokens:end -->
