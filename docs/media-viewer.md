# Media Viewer

A fullscreen photo lightbox: prev/next navigation, a counter, a thumbnail strip, and zoom/pan.
Photos only -- video is intentionally out of scope, per the Claude Design brief for
`06 Media Viewer.dc.html`.

`kuiMediaViewer()` is an imperative opener, the same shape as `kuiDialog()`/`kuiConfirm()`: it
reuses `KuiDialog` for the portal, backdrop, focus trap, Escape handling, and scroll lock,
the same way `kuiDrawer()` and the Command Palette overlay already do. The panel itself uses
`KuiDialogSize`'s `'fullscreen'` value, added alongside `sm`/`md`/`lg`/`auto` so any dialog content
that needs to own its full layout can request it, not only this component.

Grid layout, per-tile multi-select, and any trigger button are the consumer's own composition
around `kuiMediaViewer()` -- they are not part of its API. It only ever renders the lightbox.

A single photo needs no separate API: pass a one-item `items` array and the counter, Prev/Next,
and thumbnail strip disappear on their own, leaving only zoom and Close -- the same approach
established lightbox libraries (PhotoSwipe, yet-another-react-lightbox) take, one gallery API that
degrades gracefully rather than a duplicate single-photo component.

## Import

```ts
import { kuiMediaViewer } from '@kikita-labs/ui';
import type { KuiMediaViewerItem } from '@kikita-labs/ui';
```

## Usage

```ts
class PhotoGrid {
  private readonly openViewer = kuiMediaViewer();

  protected readonly photos: KuiMediaViewerItem[] = [
    { id: 'p1', src: '/photos/1.jpg', alt: 'Sunset over the bay' },
    { id: 'p2', src: '/photos/2.jpg', alt: 'City skyline at night' },
  ];

  protected openPhotoAt(index: number): void {
    this.openViewer({ items: this.photos, index });
  }
}
```

```html
@for (photo of photos; track photo.id) {
<button type="button" (click)="openPhotoAt($index)">
  <img [src]="photo.src" [alt]="photo.alt" />
</button>
}
```

`kuiMediaViewer()` must be called during an injection context (a component/directive constructor
or field initializer), exactly like `kuiDialog()`/`kuiConfirm()`/`kuiDrawer()`.

### Multi-select composition

A per-tile `input[type=checkbox][kuiCheckbox]` next to (not inside) the cover button is the
consumer's own composition, not a `kuiMediaViewer()` option:

```html
@for (photo of photos; track photo.id) {
<div style="position: relative">
  <button
    type="button"
    (click)="openPhotoAt($index)"
    [attr.aria-label]="'Open photo ' + ($index + 1)"
  >
    <img [src]="photo.src" [alt]="photo.alt" />
  </button>
  <input
    type="checkbox"
    kuiCheckbox
    [checked]="isSelected(photo.id)"
    (change)="toggleSelected(photo.id)"
    aria-label="Select photo"
  />
</div>
}
```

### Single photo, no gallery chrome

```ts
this.openViewer({ items: [{ src: '/photos/1.jpg', alt: 'Sunset over the bay' }] });
```

Just zoom and Close -- no counter, no Prev/Next, no thumbnail strip. `id` is optional here too
(defaults to `src`).

### Live index

```ts
this.openViewer({
  items: this.photos,
  index: 0,
  onIndexChange: (index) => this.lastViewedIndex.set(index),
});
```

`onIndexChange` fires once on open (with the clamped initial index) and again on every
prev/next/thumbnail/keyboard navigation while the lightbox stays open.

### Own actions

`actions` puts your own buttons, such as Download or Share, into the toolbar before the zoom buttons.
The context holds the photo on screen and its index, and follows the navigation.

```html
<ng-template #photoActions let-photo let-index="index">
  <button
    type="button"
    kuiIconButton
    shape="ghost"
    size="md"
    aria-label="Download photo"
    (click)="download(photo)"
  >
    <kui-icon name="download" />
  </button>
</ng-template>
```

```ts
private readonly openViewer = kuiMediaViewer();
private readonly photoActions =
  viewChild.required<TemplateRef<KuiMediaViewerActionsContext>>('photoActions');

protected openPhotoAt(index: number): void {
  this.openViewer({ items: this.photos, index, actions: this.photoActions() });
}
```

`items` is fixed while the viewer is open. An action that removes the photo has to close the viewer
with `close()` of the returned reference, and can open it again with the new list.

## API

`kuiMediaViewer(): (data: KuiMediaViewerData) => Observable<void | undefined>`

`KuiMediaViewerData`:

| Field           | Type                                        | Default          | Description                                                                           |
| --------------- | ------------------------------------------- | ---------------- | ------------------------------------------------------------------------------------- |
| `items`         | `readonly KuiMediaViewerItem[]`             | --               | Photos to browse. Required, must contain at least one item.                           |
| `index`         | `number`                                    | `0`              | Index to open on. Clamped to the valid range.                                         |
| `maxZoom`       | `number`                                    | `3`              | Upper zoom bound.                                                                     |
| `zoomStep`      | `number`                                    | `0.5`            | Zoom increment per Zoom in/out click.                                                 |
| `ariaLabel`     | `string`                                    | `'Photo viewer'` | Base accessible name; "photo N of total" is appended automatically.                   |
| `actions`       | `TemplateRef<KuiMediaViewerActionsContext>` | --               | Own buttons in the toolbar, before the zoom buttons. Not drawn when `items` is empty. |
| `onIndexChange` | `(index: number) => void`                   | --               | Called on open and on every navigation.                                               |

`KuiMediaViewerItem`:

| Field | Type      | Description                                                                                                                                                                                                                           |
| ----- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`  | `string?` | Stable identifier, used for tracking and thumb keys. Optional -- defaults to `src` when omitted (a URL is already a natural stable key for a photo). Pass an explicit `id` only when two items can legitimately share the same `src`. |
| `src` | `string`  | Image URL. The viewer never fetches or transforms it.                                                                                                                                                                                 |
| `alt` | `string`  | Accessible/alt text for the photo. Required, not defaulted to `''` -- pass `alt: ''` explicitly for a genuinely decorative photo.                                                                                                     |

`KuiMediaViewerActionsContext`: `$implicit` is the `KuiMediaViewerItem` on screen, `index` its position in `items`.

The returned `Observable` completes when the lightbox closes (Close button or Escape); it carries no
result value. The viewer fills the whole viewport, so there is no backdrop to click.

## Pointer, Wheel, and Touch

- Dragging a zoomed-in (`zoom > 1`) photo pans it. Panning stops the moment the pointer leaves the
  lightbox (checked against the whole viewer, not just the photo frame), and always ends cleanly
  on pointer up/cancel even if released outside the browser window (via
  [`setPointerCapture`](https://developer.mozilla.org/en-US/docs/Web/API/Element/setPointerCapture)).
- The photo itself is not natively draggable/selectable (`draggable="false"` plus
  `user-select: none`), so a pan drag never turns into the browser's own "drag this image out" or
  text-selection gesture.
- Mouse wheel / trackpad zooms in/out by one `zoomStep` per wheel event (scroll up zooms in). A
  trackpad two-finger pinch is reported by the browser as a wheel event with `ctrlKey: true`, so it
  is handled the same way.
- At zoom 1 a swipe with one finger goes to the next (left) or previous (right) photo when the finger
  lifts. It has to be at least 50 px long and mostly horizontal; a second finger cancels it. The photo
  does not follow the finger. A mouse or pen drag does not change the photo. Like the buttons, it does
  not wrap.
- A double click or a double tap zooms to 2, or to `maxZoom` when that is lower, and back to 1 when the
  photo is already zoomed in. It zooms to the middle of the photo, like the buttons.
- A touchscreen two-finger pinch zooms continuously (not stepped), scaling from the zoom level and
  finger distance at the moment the second finger touched down.

## Accessibility

- The panel is `role="dialog"` + `aria-modal="true"` (from `KuiDialog`), `aria-labelledby`
  pointing at a visually-hidden `<h2>` reading "Photo viewer, photo N of total" for a gallery, or
  just "Photo viewer" (the `ariaLabel` alone) for a single photo.
- Focus trap, focus restore to the trigger element on close, and page scroll lock come from
  `KuiDialog`, not reimplemented here.
- The counter is `aria-live="polite"`, announced on navigation without reopening the dialog. Not
  rendered at all for a single photo -- "1 / 1" carries no information.
- Close/Prev/Next/Zoom in/Zoom out are `button[kuiIconButton]`; Prev/Next/Zoom in/Zoom out get
  native `disabled` at their bounds instead of only a dimmed appearance; when the pressed button is
  disabled this way, the focus moves to the other one of the pair. Prev/Next are not rendered
  at all for a single photo, rather than shown permanently disabled.
- Buttons from `actions` come first in the toolbar and in the Tab order. Opening the
  viewer still puts the focus on Zoom in, never on one of them. Give each an accessible name; the
  arrow, Home and End keys keep navigating the photos while one of them has the focus.
- Every thumbnail is a real `<button>` with an `aria-label` ("Go to photo N of total") and
  `aria-current="true"` on the currently viewed one.

The swipe and the double tap are only shortcuts: Previous, Next, the thumbnails, the arrow keys and the
zoom buttons do the same with a single press (WCAG 2.5.1).

| Key             | Action                                                             |
| --------------- | ------------------------------------------------------------------ |
| Tab / Shift+Tab | Cycles focus inside the lightbox (trap from `KuiDialog`).          |
| Escape          | Closes the lightbox.                                               |
| Left / Right    | Previous / next photo. Does not wrap -- bounds disable the button. |
| Home / End      | First / last photo.                                                |
| Enter / Space   | Activates the focused button (native).                             |

## Explicitly Not Included

- Video. Only photos are supported.
- A `selectable`/multi-select prop on the component itself -- grid layout and per-tile selection
  are the consumer's own composition (see Usage above).
- A natural-image-size-aware pan clamp -- panning while zoomed uses a fixed offset budget per zoom
  step, not the photo's actual rendered dimensions.
- Range/gallery-group linking across multiple `kuiMediaViewer()` calls -- each open is independent.

## Style Import

Import `@kikita-labs/ui/styles` (which includes `media-viewer.css`) once in your application
styles.

<!-- color-tokens:begin -->

## Color Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the semantic role in the Default column.

| Token                                       | Default             | Controls               |
| ------------------------------------------- | ------------------- | ---------------------- |
| `--kui-media-viewer-thumb-focus-ring-color` | `--kui-color-focus` | Thumb focus ring color |

<!-- color-tokens:end -->

<!-- geometry-tokens:begin -->

## Geometry Tokens

Set any of these on the component or an ancestor to restyle one part. Each token is optional: when it
is not set, the part uses the scale token in the Default column.

| Token                                     | Default              | Controls              |
| ----------------------------------------- | -------------------- | --------------------- |
| `--kui-media-viewer-toolbar-padding`      | `--kui-space-4`      | Toolbar padding       |
| `--kui-media-viewer-counter-font-size`    | `--kui-text-sm-size` | Counter font size     |
| `--kui-media-viewer-toolbar-actions-gap`  | `--kui-space-2`      | Toolbar actions gap   |
| `--kui-media-viewer-stage-padding-inline` | `--kui-space-16`     | Stage padding, inline |
| `--kui-media-viewer-frame-radius`         | `--kui-radius-md`    | Frame corner radius   |
| `--kui-media-viewer-strip-gap`            | `--kui-space-2`      | Strip gap             |
| `--kui-media-viewer-strip-padding-block`  | `--kui-space-3`      | Strip padding, block  |
| `--kui-media-viewer-strip-padding-inline` | `--kui-space-4`      | Strip padding, inline |
| `--kui-media-viewer-thumb-radius`         | `--kui-radius-sm`    | Thumb corner radius   |

<!-- geometry-tokens:end -->
