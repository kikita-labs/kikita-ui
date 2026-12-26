# Changelog

All notable changes to `@kikita-labs/ui` are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this
project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.3.1] - 2026-12-26

### Fixed

- Table: a sortable header no longer breaks the hydration of a server-rendered page in development
  mode (NG0500). The browser adds its sort button.
- Table: the text of a sortable header, and the name of its sort button, follow a later change, for
  example of the page language.

## [2.3.0] - 2026-12-26

### Added

- `kuiConfirm()` accepts `onConfirm` for work that takes time: the dialog stays open with a busy
  confirm button until the promise or observable is over, and becomes usable again when it returns
  `false` or fails.
- Menu has a two-way `open`, like Popover: `[(open)]` opens it at its trigger, closes it, and
  reports every change.
- Command Palette items accept `glyph`, an SVG icon as glyph data, next to the text `icon`.
- Combobox: `restoreOnBlur` (also `defaults.combobox.restoreOnBlur`) puts the previous value and its
  label back when focus leaves after an edit that chose no option.
- Dropdown: `panelAlign` (also `defaults.dropdown.panelAlign`) lines the panel up with the `start`
  or `end` of its anchor. A panel that does not fit on the screen at one edge now uses the opposite
  edge.
- Dropdown: `[kuiOptionGroup]` groups options under a visible label in Select, Combobox and
  standalone lists.
- Select: `ng-template[kuiSelectValue]` also draws the value of a select without `multiple`. A
  template that was declared there and ignored before now shows.
- Calendar and Calendar Range: `ng-template[kuiCalendarDay]` draws the content of the day cells, for
  example a price; the button, keyboard and accessible name stay.
- Charts: `height` input sets the height in pixels and wins over `size`.
- Charts: `axes.yMin`, `yMax` and `yStep` fix the value axis, and `xMin`, `xMax` and `xStep` the
  horizontal axis of a scatter chart. A bar chart ignores a bound that would cut a bar.
- Toast: a config accepts a `template` in place of `message`, for a link, a list or bold text. Its
  context holds the toast reference.
- Toast: `icon` in the config replaces the icon of the appearance for one toast and gives a neutral
  toast one.
- Tooltip: `kuiTooltip` accepts a template, for line breaks, bold text or `<kbd>`. The content has
  to stay non-interactive.
- Media Viewer: an `actions` template puts own buttons, such as Download or Share, into the toolbar.
  It receives the photo on screen and its index.
- Media Viewer: a one-finger swipe goes to the next or previous photo while the photo is not zoomed
  in.
- Media Viewer: a double click or double tap zooms the photo to 2 (or `maxZoom` when that is lower)
  and back.
- `defaults.field.errorMessage` gives a Signal Forms error without a `message` its text, for the
  whole app or a subtree. A projected `kuiError` turns it off.
- `ng-template[kuiFileUploadItem]` draws the content of the file rows of `kui-file-upload`, with
  `remove`, `retry` and `previewUrl` in its context. The row keeps its border, focus and keys.
- `presets` on `kuiColorInput` (and `defaults.colorInput.presets`) replaces the theme seeds in the
  picker with your own named colors; an empty list hides the row.
- `imageLoading` on `kui-avatar` and `kui-avatar-group` sets the native `loading` attribute of the
  images.
- An `<svg>` or `kui-icon` marked with `kuiAvatarIcon` replaces the initials and the person icon of
  `kui-avatar`, for teams, bots and projects.
- `ng-template[kuiAvatarOverflow]` draws the content of the `+N` circle of `kui-avatar-group`, so a
  button can show the hidden people.
- Table: `isRowSelectable` says which rows can be selected. The checkbox of any other row is
  disabled, and select-all leaves it as it is.
- Tree: `ng-template[kuiTreeNodeContent]` draws the content of a row in place of the icon and label;
  the toggle, checkbox, keyboard and ARIA state stay.
- Stepper: `ng-template[kuiStepIcon]` inside `kui-step` replaces the number in the circle; done and
  error steps keep the check and the cross.
- Pagination: `pageHref` returns the URL of a page and turns the page controls into links that can
  be crawled, copied and opened in a new tab. A plain click still only sets `currentPage`.
- Radio: `[kuiRadioGroup]` names a set of radios by the label of `kui-field` and carries its hint,
  error, required and invalid state.

### Fixed

- Popover no longer runs past the edge of the screen: a panel too high for the free space scrolls
  its content, which is then a tab stop. `--kui-popover-max-height` sets a lower limit.
- Calendar and Calendar Range: months and years with no day between `minDate` and `maxDate` are
  disabled in the month and year views.
- Bar Chart: a vertical chart shows all its value labels and grid lines, not only the first and the
  last.
- Time Picker: a `minTime` later than `maxTime` is now a range over midnight, for example 22:00 to
  06:00. Before, it disabled every time.
- Forced colors: the text and marks of selected, active and checked parts are readable in Calendar,
  Calendar Range, Time Picker, Tabs, Segmented, Chip, Select, Combobox, Command Palette, Tree,
  Pagination, Checkbox, Radio and Switch; the dots of a compact Stepper, the Avatar status, the
  Splitter line and the colors of Color Input are visible.
- OTP Input: in Firefox, a click next to the character of the focused cell selects it again, so
  Backspace and typing work.
- Menu and Popover no longer open partly outside the left or right edge of a narrow screen: a panel that does not fit takes another alignment or side, or moves sideways.
- Select, Combobox, Date Picker, Time Picker, Color Input, `[kuiDropdownFor]` and Menu open again when their trigger is pressed, by pointer or keyboard, while the panel plays its exit animation.

## [2.2.0] - 2026-12-25

### Added

- `kui-calendar-range` gains the `dayClass` input that `kui-calendar` has since 2.1.0. `KuiCalendarDayClass` may return `undefined`.
- Calendar and Calendar Range: `firstDayOfWeek` input and `defaults.calendar.firstDayOfWeek` / `defaults.calendarRange.firstDayOfWeek` choose the first column independently of the locale.
- Table: `selected` (two-way) and `sort` inputs set the selection and the sort from outside.
- Number Input and Slider: `valueChange` output, so `[(value)]` works with a signal and without a form.
- Slider: `formatValue` input for the tooltip and `aria-valuetext`.
- Tabs: `disabled` input on `kuiTab`; keyboard navigation skips the tab.
- Select and Combobox: `compareWith` input to match object values that were loaded separately.
- `kuiDialog()`, `kuiConfirm()`, `kuiMediaViewer()` and `kuiDrawer()` return a `KuiDialogRef` or `KuiDrawerRef`: the same result observable, with a `close()` method.
- The theme `<style>` element carries the Content Security Policy nonce of the application (`ngCspNonce` or `CSP_NONCE`).
- `ng-template[kuiAccordionHeader]` for custom trigger content, and `headingLevel` on `kui-accordion` to put the triggers into the heading outline of the page.
- A `messages` input on Avatar, Avatar Group, Combobox, Link, Number Input, OTP Input, Select, Splitter, Stepper, Table and Tabs.
- The bar, line, scatter and donut charts have a `pointClick` output with the chosen bar, point or slice (a click, a tap, Enter or Space), and a `tableToggle` input and default that hides the Table button.
- `ng update` to 2.2 reports the deprecated exports, attributes, inputs and tokens a workspace uses, and [Removals planned for 3.0](docs/removals-v3.md) lists them all. Fourteen generated tokens that no component reads are deprecated (chart heights, donut thickness and tooltip, select dropdown and option, skeleton gap, segmented shadow); `--kui-color-input-picker-width` now sets the width of the picker.
- Menu and every option list (Dropdown, Select, Combobox) move focus to the item that starts with the typed letters; option lists also support `Home` and `End`.
- Alert has a `live` input (`assertive`, `polite` or `off`) that overrides the announcement chosen by its appearance.
- Tooltip has a `showDelay` input and default for the pointer; keyboard focus and a tap still show it at once.
- Dialog and Drawer configs accept `panelClass` for the overlay element, for example to set tokens for one dialog.
- File Upload emits `rejected` with the files that broke `accept`, `maxSize` or `maxCount` and the reason.
- OTP Input has an `allowedCharacters` expression that narrows what can be typed or pasted.
- Tree has `resetChildren(id?)`, which makes the next expand call `loadChildren` again.

### Changed

- Select, Combobox, Date Picker and Time Picker share one implementation of their dropdown, clear button and touch reporting, and the dialog and the drawer share their closing logic. The public API is unchanged.
- `kuiOption`, `kuiRow` and the `comparator` of `kuiTh` take their type from the bound value, `[data]` of the table and `[disabledDates]` accept readonly arrays, and an application can declare its icon names in `KuiIconNames` to have them checked. A `maxVisible` of 0 no longer makes the toast service throw.
- The library is built and tested with Angular 22.3; the supported range is still `^22.0.0`. The optional `typescript` peer is limited to 6.x, because the schematics need the compiler API that TypeScript 7 does not have, and they say so instead of failing.
- The package is built with `@angular/build:library` in place of the deprecated `ng-packagr`. Its files and exports are the same; the unused `tslib` dependency is gone.
- Every export is about 1 kB smaller: the chart patterns and two selector lists no longer end up in bundles that do not use them (`kuiInput` is 2.7 kB instead of 3.7 kB).

### Fixed

- Date Picker and Time Picker: deleting the text by hand sets `value` to `null` instead of keeping the old value. Unreadable text still keeps the last valid value, and now adds a `kuiDate` or `kuiTime` parse error to the bound Signal Forms field, so the form is invalid.
- Calendar and Calendar Range: PageUp, PageDown and their Shift variants no longer skip a month from the 29th, 30th or 31st.
- Calendar and Calendar Range: the year view header names the decade it shows (`2021–2030`) instead of a twelve-year span that did not match the grid.
- Date Picker no longer resets `minDate` and `maxDate` set on the paired `kui-calendar` while it has no bound of its own.
- Date Picker marks a typed date invalid when the `disabledDates` of the paired `kui-calendar` matches it.
- Calendar, Calendar Range and Date Picker open on the month of their value, also when the value arrives later. A bound `viewDate` and a month chosen by the user still win.
- Calendar and Calendar Range announce the new month, year or decade after every navigation, not only after a pick from the month grid.
- Calendar Range clears the hover preview when the pointer leaves the grid and no longer previews onto disabled days.
- Calendars left open overnight mark the new day as today.
- Time Picker: an hour or minute stays selectable while some time in it is allowed (`minTime` 09:30 no longer disables hour 9 and every minute of an empty picker). A pick moves the smaller fields to the nearest allowed value.
- Time Picker "Now" respects `hourStep` and the disabled hours, minutes and seconds, and writes the value once.
- Time Picker in the 12-hour format reads a typed `00:30` as 12:30 AM instead of rejecting it.
- Table orders `Date` values by time and text by the library locale instead of the browser default.
- Table select-all changes only the rows in `data` and keeps the selection of other pages. The new `rowKey` input keeps rows selected when `data` is replaced by fresh copies.
- A sorted `sticky` table header stays sticky.
- Table rows show their separator line; `--kui-table-row-border` had no visible effect before.
- Number Input steps once per touch and only with the primary button; screen reader clicks on its buttons work.
- Number Input keeps the decimals of the value and the step, so 0.1 + 0.2 gives 0.3.
- Number Input supports `size="xs"`, reads the `--kui-input-height*` tokens and has the same outer height as `kuiInput` (it was 2px taller).
- Slider no longer leaves its container in the page when the host is destroyed.
- Slider shows values with the precision of its `step` in the tooltip instead of rounding to an integer.
- File Upload `accept` follows the native rules: `image/*`, `.pdf` and exact MIME types are checked the way the file dialog does.
- A file dropped on a disabled File Upload no longer replaces the page.
- OTP Input fills every cell when the browser autofills a one-time code.
- OTP Input is one tab stop, and a code wider than the page scrolls with square cells instead of squeezing them.
- A disabled `a[kuiButton]`, `a[kuiIconButton]`, `a[kuiLink]` and `a[kuiMenuItem]` no longer runs `(click)` handlers.
- Controls and tooltips keep an `aria-describedby` written in the template and add their own ids to it; buttons and links keep an authored `tabindex`.
- The `kui-field` label follows an explicit `id` of its control, and several radios in one field no longer share one id.
- Segmented and File Upload inside `kui-field` are named by its label and described by its hint and error.
- Tabs whose values have no Latin letters no longer share one id, so `aria-controls` points at the right panel.
- Tabs and Segmented can be reached with Tab while nothing is selected.
- Segmented arrow keys, Home and End skip disabled segments.
- Combobox, Select, Date Picker and Time Picker become touched when focus leaves them, not only when their dropdown closes.
- Combobox no longer swallows Space and Enter while its list is closed: a space can be typed after Escape and Enter submits the form.
- The Select chevron is no longer an extra tab stop after the input.
- `clearable` on Select, `external` on Link and `legend` on the charts work as plain attributes.
- A Tree parent with a disabled child can be unchecked again.
- Tree handles a rejected `loadChildren`: the node stays collapsed, can be expanded again, and the new `loadError` output reports the failure.
- The Dialog and Toast examples pass a `DestroyRef` to `takeUntilDestroyed`, so they no longer throw NG0203 when copied.
- Links, buttons and text fields inside a Carousel slide react to the mouse: a press becomes a drag only after 5px.
- Carousel no longer changes the slide when arrow keys, Home or End are pressed in a text field inside a slide.
- Carousel autoplay: the Play/Pause control shows the choice of the user, autoplay stays paused until both the pointer and focus have left, and it stops on the last slide without `loop`.
- Carousel no longer jumps back a slide when a slow page interrupts its smooth scroll.
- Dialog, Drawer, Dropdown, Menu and Popover close and emit when their exit animation is switched off or cancelled.
- Closing a Popover no longer takes focus back after a click into another control.
- Popover `[(open)]` opens and closes the panel when it is written from code, instead of only reporting the state.
- Dialog and Drawer are named by their title also when it is rendered after opening, for example by `@if`.
- Tooltip moves to the opposite side when the preferred one does not fit into the viewport.
- Enter on "Clear search" of the Command Palette clears the query instead of running the active command.
- Circular Progress with `size="xs"` is 16px instead of falling back to the 36px of `md`.
- Group gives a Field that is added later its share of the width.
- `<kui-splitter-pane size="30">` compiles in strict templates.
- Splitter keeps the proportions of explicit pane sizes that do not add up to 100 and fills the container.
- Splitter emits `sizesChange` with the restored sizes when Escape cancels a drag.
- A collapsible Splitter pane is reported as collapsed while it is at its minimum, however it got there, so Enter and the button always do what their label says.
- Toast emits `action$` once, completes it and closes, as documented. A handler that calls `update()` keeps the toast open.
- Toast pauses its timer while one of its buttons is focused, so keyboard users have time to use it.
- A rejected icon resolver no longer breaks `kui-icon`: the next icon set or `src` is used. Failed Lucide requests are repeated instead of being cached.
- Media Viewer opened with an empty `items` array shows "No photos" (`mediaViewer.empty` message) instead of throwing.
- Avatar falls back to initials when the server-rendered image failed before hydration.
- Stacked Bar Chart treats the missing values of a short series as gaps instead of throwing.
- Date fields accept their own text in locales whose numeric date contains a word, such as the year mark after `15.05.2020` in Bulgarian.
- Pagination, Carousel, Media Viewer, Select and Time Picker controls no longer submit the form around them.
- Selected options, tree rows, table checkboxes, calendar ranges, carousel dots, avatar status, viewer thumbnails and toast progress stay visible in forced colors.
- The close button of Drawer and the clear button of Command Palette show the focus ring. Their colour tokens are `--kui-drawer-close-focus-ring-color` and `--kui-command-clear-focus-ring-color`.
- Tabs, Segmented, Stepper, Checkbox, Radio, Switch, Combobox and the Media Viewer zoom respect `prefers-reduced-motion`.
- `--kui-checkbox-size` and `--kui-splitter-gutter-size` work when they are set on an ancestor. The generated theme no longer defines `--kui-checkbox-size`; its default is part of the component, as for the other size tokens.
- `ng add` reads `angular.json` with comments and keeps them, does not add the stylesheet twice, ignores commented code, extends an existing import and only warns when it finds no `providers` array.
- Pagination and Carousel move the focus to the current page button or to the other arrow when the pressed arrow becomes disabled. The focus was lost to the page.
- Media Viewer keeps the focus inside when a zoom or arrow button reaches its limit, and paints its dark scrim in the light theme as well.
- A long title of Dialog and Drawer no longer runs under the close button.
- `clip` (deprecated) is replaced by `clip-path` in the visually hidden texts, and `word-break: break-word` by `overflow-wrap: anywhere` in the tooltip.
- Tooltip and Popover open on the left or right when there is room; the library styles made CDK measure a panel as wide as the window.
- Tab in an open Menu or standalone Dropdown closes the panel and moves on to the element after the trigger; the focus used to leave the page.
- Tree: a disabled parent no longer expands or collapses, and children loaded into a checked node are checked with it.
- The listbox of a multiple Select has `aria-multiselectable`, a disabled or read-only Select has no chip remove buttons, and Combobox shows no clear button for an empty string.
- Switch: the thumb of a checked switch stays inside the track in a right-to-left page.
- OTP Input takes the size of its Field.
- Icon does not ask a resolver while `source` is set, a `kuiMenuFor` without a menu announces no popup, File Upload keeps keyboard focus in the list after a removal, and the Media Viewer error text is centered.
- Progress: the linear indeterminate bar no longer moves when the user asks for reduced motion.
- Table: `td[kuiCell]` has the documented `sticky` input.
- File Upload: the accessible name of the dropzone contains the text on screen, so voice control finds it by that text.
- Time Picker and Date Picker keep a character typed right after the text was cleared. The cleared value used to be drawn over it.
- Toast: the label of the action button is readable. It used the border color of the accent bar in the neutral appearance.

## [2.1.0] - 2026-12-25

### Added

- `kui-calendar` gains a `dayClass` input (`KuiCalendarDayClass`, `(date: Date) => string`) that adds CSS classes to single days, for example holidays or shortened working days. See [Calendar](docs/calendar.md#per-date-classes).

## [2.0.0] - 2026-10-07

### Added

- Chart: `patterns` input on `kui-bar-chart`, `kui-donut-chart` and `kui-line-chart` (with `area`) fills series with eight hatch patterns; line and scatter marks use a marker shape per series; the legend swatch shows the same shape or pattern. In forced colours every chart draws with system colours, dashed lines, patterns and shapes. `KuiChartLegendEntry` gains `shape` and `pattern`.
- Chart: axis titles (`axes.xTitle`, `yTitle`) are drawn, the chart measures its container, two-dimensional keyboard navigation with DOM focus, `--kui-chart-axis-title-color` and `--kui-chart-legend-swatch-size`.
- `KuiTooltip` is hoverable, dismissible with `Escape` and persistent (WCAG 1.4.13); the Chart tooltip is dismissible with `Escape` and keeps following the pointer.

- Internationalization: every piece of text the library owns (accessible names, visible words, placeholders, hints, announcements, role descriptions; 153 messages in 29 groups) is a typed message in `KuiMessages` with an English default (`KUI_ENGLISH_MESSAGES`). Override it for the application with `provideKikitaUi({ messages })`, for a subtree with `provideKuiMessages` or `provideKuiI18n`, and for one instance with the `messages` input of Calendar, Calendar Range, Carousel, the four charts, Color Input, Command Palette, Date Picker, File Upload, Pagination and Time Picker (`kuiMediaViewer({ messages })` for the viewer). Pass a `Signal` to follow the application's language at runtime. A message is a string or a function with one named parameter object; function messages receive `ctx.formatNumber` and `ctx.plural`. The single-purpose label inputs (`ariaLabel`, `closeLabel`, `label`, `swatchLabel`, `errorLabel`, `placeholder`, `emptyText`) are `undefined` when omitted and resolve through the messages. See [docs/i18n.md](docs/i18n.md).
- `KuiI18n`, a service per injector level that holds the formatting `locale` and the merged `messages` as signals (`get(group)`, `setLocale`, `setMessages`), `provideKikitaUi({ locale })` (a tag, a `Signal` or a function), `provideKuiI18n`, `KuiMessageContext`, `KuiPluralForms` and the `KuiMessages*` types. `provideKuiLocale` accepts a `Signal` and works for a subtree.
- Date Picker `format` input and `defaults.datePicker.format`: `'locale'` (default) or a pattern of `d`/`dd`, `M`/`MM` and `yyyy` tokens such as `dd.MM.yyyy`. File Upload entries gain `errorKind` (`'type'` or `'size'`), so the displayed error follows the active messages.
- `pnpm audit:static` fails on literal English in component templates, `aria-*`, `placeholder` and `Renderer2` calls, on a message without JSDoc or without a reader, and on Playground catalogues (`kui` key in `en.json` and `ru.json`) that do not hold exactly the library keys.
- The Playground feeds `locale` and `messages` from its Transloco language: switching the shell language switches every Kikita UI label. The `kui` catalogues and a short adapter are the reference for connecting any translator.

- Structural icons: the glyphs components draw for themselves (close, remove, clear, chevrons, status marks, separators, external-link mark) are now icon data that you can replace. `defaults.icons` takes one glyph per role (`close`, `remove`, `clear`, `pickerChevron`, `previous`, `next`, `first`, `last`, `disclosure`, `separator`, `check`, `statusInfo`, `statusSuccess`, `statusWarning`, `statusDanger`, `externalLink`) for the app or a subtree, and component keys take one slot each (`dialog.closeIcon`, `select.chevronIcon`, `pagination.previousIcon`, ...). Precedence is component slot, then role, then the built-in glyph. A glyph is `KuiIconGlyph` (the Lucide icon-node layout) drawn through an allowlist of SVG elements and attributes, never through `innerHTML`, so it is safe from any source and renders on the server. See [Structural Icons](docs/structural-icons.md).
- `--kui-icon-stroke-width` and `--kui-icon-vector-effect` tokens control the line of structural icons and of stroke-based `kui-icon` content (a number in grid units; `non-scaling-stroke` keeps the line the same number of pixels at any size). `kui-icon` gains `strokeWidth` and `absoluteStrokeWidth` inputs that set them. Defaults are unchanged.
- `kui-icon` accepts glyph data wherever it accepted SVG markup: in `[source]`, in `provideKuiIcons()` registries and in resolvers (`KuiIconContent`, `KuiIconGlyph`). A name found in a static registry now renders on the first pass instead of after a promise.
- `createKuiLucideResolver({ version, baseUrl })` and `KUI_LUCIDE_STATIC_VERSION` build the default Lucide resolver for another version or for icon files on your own origin.
- Picker option interfaces share `KuiPickerIconOptions`; `KuiIconsOptions`, `KuiIconRole` and the glyph types are exported.

- `kuiAutoFocus` directive (`KuiAutoFocus`) that focuses its host, or its first focusable descendant, after the browser has rendered, once on first render and on every `false` to `true` change. It never runs on the server, adds no `tabindex`, yields to focus the user already set, waits for a dialog or popover enter animation, and marks the host `cdkFocusInitial` so Dialog and Drawer focus traps agree. Input `kuiAutoFocusPreventScroll`. See [Auto Focus](docs/auto-focus.md).
- `kui-field` exposes its required state, from the explicit `required` input or a Signal Forms `required(...)` validator, to assistive technology as `aria-required` on Input, Textarea, Checkbox, Switch, Number Input, Color Input, Select, Combobox, Date Picker and Time Picker. A single Radio and Slider are exceptions because their roles do not support it; `kui-otp-input` marks only its first cell.
- `kui-otp-input` gains a `required` input and a `focus(options?)` method, and `kui-segmented` gains `focus(options?)`, so Signal Forms `focusBoundControl()` reaches both controls instead of the non-focusable group host.
- `pnpm audit:static` now fails when a class implementing `FormValueControl` or `FormCheckboxControl` declares an input, model or output that differs from a contract member (`readonly`, `required`, `touched`, ...) only by case.
- `provideKuiDefaults(...)`, the `KuiDefaults` service and `provideKikitaUi({ defaults })` with one flat map of component defaults (`KuiComponentDefaults`: `size`, `button`, `iconButton`, `field`, `select`, `combobox`, `datePicker`, `timePicker`, `tooltip`, `toast`). Every property accepts a plain value or a `Signal`, the whole value may be a function that runs in an injection context, and `KuiDefaults.set`, `update` and `get` change and read them at runtime. Levels merge per component key and per property across injectors. New `datePicker` and `timePicker` keys, read before the `field` key. See [docs/di-defaults.md](docs/di-defaults.md).
- Defaults for overlays: `popover`, `menu`, `dropdown`, `dialog` and `drawer` keys (placement, offset, alignment, arrow, trigger type, hover delay, min width, max height, close on select, panel width, dialog and drawer size, side, closable and dismissal) and `placement` under `tooltip`. The matching inputs of `kui-popover`, `kui-menu` and `kui-dropdown` no longer carry a literal default (their value is `undefined` when omitted); the built-in values are unchanged. `KuiOverlayPositionOptions` is the shared base of the anchored overlays.
- Defaults for `calendar`, `calendarRange` (size, flat, weekend, footer and navigation flags; shared `KuiCalendarViewOptions`), `timePicker` (format, steps, seconds), `carousel` (items per view, loop, autoplay, interval, arrows, dots, dragging) and `pagination` (variant, sibling and boundary count, page size choices), and `offset` under `tooltip` (new `offset` input on `kuiTooltip`; the gap was a fixed 6 px). The matching inputs are `undefined` when omitted and resolve through the defaults; built-in values are unchanged.
- Defaults for every remaining primitive: `badge`, `breadcrumbs`, `chip`, `emptyState`, `loader`, `segmented`, `table`, `input`, `textarea`, `checkbox`, `radio`, `switch`, `colorInput`, `numberInput`, `slider`, `accordion`, `alert`, `card`, `tabs`, `stepper`, `tree`, `group`, `avatar`, `avatarGroup`, `link`, `progress`, `separator`, `skeleton`, `fileUpload`, `otpInput` and the four chart types (`barChart`, `lineChart`, `donutChart`, `scatterChart`). Size, shape, appearance, variant, orientation and the display flags of each can be set once under its key. A control inside `kui-field` follows an explicit size of the parent field first, then its own key, then `defaults.field.size`, then the global size.
- `typography` (`variant`, `tone`) and `splitter` (`orientation`, pane `minSize`) keys, and `select.multipleDisplay`. `kuiLink` composes `kuiText` but ignores `defaults.typography`, because a link owns its text colour. `KuiSplitterContext.orientation` is now `effectiveOrientation`.
- The option interfaces moved next to their components (`components/<name>/kui-<name>-options.interface.ts`, `types/` for the shared overlay and modal bases); every public name is unchanged. `lib/tokens` now only holds the deprecated provider wrappers.
- Every component page has a Provider Defaults section with the configurable options of its key.
- **Behavior (API):** the `KuiStepperContext` field `linear` is now `effectiveLinear` and the `KuiTreeContext` field `mode` is now `effectiveMode` (both are `@internal` fields of exported context tokens), because the matching inputs are `undefined` when omitted. `kui-color-input` re-applies its container state when the resolved size changes.
- `theme-default.css`, generated from `DEFAULT_KUI_THEME` by `pnpm generate:theme-css` and imported by `@kikita-labs/ui/styles`: the default theme works from CSS alone. A script test fails when it is stale.
- `pnpm audit:static` now fails when a component style writes a colour literal other than black or white (with or without alpha) and skips the generated theme file in its token checks.
- Solid-fill roles derived from the seeds: `--kui-color-<role>-on-fill` (white or near-black, chosen by measured contrast), `--kui-color-<role>-fill-away`, `--kui-color-<role>-indicator` (an accent that reaches 3:1 on every surface of the mode) and `--kui-color-<role>-text` (4.5:1 text and icon colour) for `primary`, `success`, `warning`, `danger` and `info`; `--kui-color-neutral-fill` and `--kui-color-neutral-on-fill`; `--kui-color-border-control` (3:1 boundary of interactive controls), `--kui-color-text-placeholder`, `--kui-color-on-scrim` and `--kui-color-focus`. A seed whose lightness is about 0.57 and that neither white nor near-black text reaches 4.5:1 on gets a slightly corrected solid fill; `--kui-<scale>-6` stays the seed. Components adopt these roles in a follow-up change of the same release.
- Info solid fills now have `--kui-color-info-fill-hover` and `--kui-color-info-fill-active`.
- 235 component geometry tokens for the corner radius, font size, height, gap and padding of component parts (for example `--kui-alert-radius`, `--kui-calendar-day-font-size`, `--kui-file-upload-dropzone-gap`, `--kui-input-height-lg`, `--kui-icon-button-size-sm`). Each defaults to the scale token the part used before. Square controls use one `-size` token for width and height. Every component page lists them in a "Geometry Tokens" section.
- 210 component color tokens, one for every color part of File Upload, Calendar, Slider, Stepper, Color Input, Number Input, Command Palette, Dialog, Table, Select and listbox options, Time Picker, Chip, Drawer, Toast, Breadcrumbs, Chart chrome, Tabs, Tree, Accordion, Combobox, Empty State, Popover, Carousel, Card, Date Picker, Media Viewer, Pagination, Progress and Segmented. Each is optional and defaults to the semantic color the component used before, so nothing changes visually; names follow `--kui-<component>-<part>-<property>[-<state>]`, for example `--kui-calendar-day-bg-selected` and `--kui-file-upload-dropzone-border-invalid`. Every component page lists its tokens in a "Color Tokens" section. `pnpm audit:static` now fails when a style reads a semantic color role without a component token (the Typography tone classes are the only exception).
- Semantic tokens `--kui-color-success-fill-hover`, `--kui-color-success-fill-active`, `--kui-color-warning-fill-hover`, `--kui-color-warning-fill-active`, `--kui-color-danger-soft-bg-hover` and `--kui-color-danger-soft-bg-active`, plus the Button component tokens `--kui-btn-success-bg`, `--kui-btn-success-bg-hov`, `--kui-btn-success-bg-act`, `--kui-btn-warning-bg`, `--kui-btn-warning-bg-hov` and `--kui-btn-warning-bg-act`.
- `pnpm audit:static` now fails when a style or template under `projects/ui/src` or the Playground reads a palette step (`--kui-<scale>-<step>`) or a `--kui-seed-*` variable directly. See [docs/theming.md](docs/theming.md#overriding-tokens) for the override scopes.

- Shared tokens that make one behaviour a single knob: `--kui-duration-quick` (`120ms`, exits; the Chart already read it but nothing defined it) and `--kui-ease-exit`, `--kui-opacity-disabled` (`0.5`), `--kui-focus-ring-width` (`3px`), `--kui-focus-ring-width-sm` (`2px`), `--kui-focus-ring-offset` and `--kui-focus-ring-offset-inset`, `--kui-border-width-heavy` (`2px`), the half steps `--kui-space-0-5` and `--kui-space-1-5`, `--kui-line-height-control` (`1.3`), `--kui-type-overline-letter-spacing` (`0.06em`) and `--kui-loader-duration-reduced`, plus the colour roles `--kui-color-scrim` and `--kui-color-scrim-strong`. See [Shared Tokens](docs/tokens.md#shared-tokens).
- Component tokens for sizes that were literals: `--kui-alert-icon-size`, `--kui-calendar-width-sm`, `--kui-dropdown-max-height`, `--kui-file-upload-dropzone-icon-size`, `--kui-stepper-dot-size`, `--kui-tab-indicator-size`, `--kui-toast-accent-width`, `--kui-tree-toggle-size`, `--kui-tree-icon-size` and `--kui-tree-spinner-size`.
- `pnpm audit:static` now fails on a numeric `font-weight`, on a duration or easing literal in `transition` and `animation`, on a literal focus outline width or offset, on a literal opacity in a disabled or readonly state, on a numeric text `line-height` other than `0` and `1`, on a literal `border-radius`, and on a literal fallback inside `var()` of a global scale token. Exceptions are listed with a reason and an owner.
- Contrast profiles: `createKuiTheme({ contrast })` and `provideKuiTheme({ contrast })` take `'strict'` (default) or `'soft'`. `soft` re-points `--kui-color-border-control` and `--kui-color-border-control-hover` to quieter neutral steps (6 and 8 instead of 10 and 11), below the 3:1 of WCAG 1.4.11; text, focus and fills are unchanged. Every profile other than the default is emitted as the variables it changes behind `[data-kui-contrast="soft"]` on `<html>`, so it can be switched at runtime with no new theme. A profile with a media query (`strict`: `prefers-contrast: more`) also applies on its own while the attribute is absent, so an explicit attribute always beats the system setting. New exports: `KuiThemeContrast`, `DEFAULT_KUI_THEME_CONTRAST`. See [Theming](docs/theming.md#contrast-profiles).
- Playground: a contrast switch (Strict, Soft) in the palette popover.

### Changed

- **Breaking (Chart):** arrow keys move DOM focus and Up and Down move between series; `KuiChartPoint.x`/`y` are data units and `r` is passed; bubble `r` is in CSS pixels; axis text is 13px by default and keeps its pixel size; `--kui-chart-legend-swatch-radius` is removed. See the migration guide.
- Chart: a bar is one path whose end away from its axis is rounded (it was a rounded `<rect>` over a square patch that showed as a second shape on hover and with patterns); the rounding follows `--kui-chart-bar-radius`.
- Chart: donut with a zero total draws no arc; a flat value domain is expanded; ticks round to the precision of their step; chart ids are unique per application and equal on server and client; the bar loading skeleton shrinks with its container; the donut sweep stops when reduced motion is turned on.
- **Breaking:** Angular classes lose their construct suffix and their files lose the construct infix. `KuiSeparatorDirective` is `KuiSeparator`, `KuiTabsComponent` is `KuiTabs`, `KuiToastService` is `KuiToast`; a class name is the PascalCase of its selector, as in Angular 20+, Material and the CDK. Pipes keep their suffix (`KuiComboboxHighlightPipe`). Selectors, inputs, outputs, `exportAs`, CSS custom properties and CSS class names are unchanged. Run `ng update @kikita-labs/ui`: the `rename-symbols-v2` migration rewrites imports, re-exports and uses in your TypeScript files. The full table of 74 names is in [docs/migration-v2.md](docs/migration-v2.md).
- **Breaking:** `kuiProvideLocale` is now `provideKuiLocale`, following Angular's `provideX` convention; the new `provideKuiDefaults`, `provideKuiI18n` and `provideKuiMessages` use it from the start. The deprecated `kuiProvide*Options` helpers keep their names until they are removed in 3.0. In the charts, the data type of a legend entry is `KuiChartLegendEntry` and `KuiChartLegendItem` is the template directive.
- Package layout and style source: each primitive's stylesheet now lives beside its component (`lib/components/<name>/kui-<name>.css`), `styles/kikita-ui.css` imports them by relative path and `ng-package.json` mirrors `lib/**/*.css` into the package, so the entry resolves the same imports in the repository and in `dist`. The bundled stylesheet is unchanged in rules and order apart from Field and Icon (below); `@kikita-labs/ui/styles` and `kikita-ui.css` stay the only public style paths. Stylesheets that no single primitive owns (base, density, glyph, listbox, selection, field actions, forced colors, scrollbar, cdk overlay) stay in `styles/`. Component templates longer than three lines moved into `.html` files and the static audit enforces that limit.
- `kui-field` and `kui-icon` styles moved from component-scoped `styleUrl` files into the shared `kui.components` layer (`kui-field.css`, `kui-icon.css`) without `::ng-deep`. Both now need `kikita-ui.css` like every other component, which `ng add` already installs, and an unlayered application rule overrides them without raising specificity.
- Library layering: components no longer import `kui-field`; controls inject the `KUI_FIELD` token and the Dropdown, Calendar and Time Picker Panel register with the field, so a control pulls only the code it uses (`kuiInput` 74.8 to 3.0 kB, Select 86 to 33 kB, Date Picker 82 to 30 kB in a minimal application). No public selector, input or output changed. `pnpm audit:architecture` and `pnpm audit:bundle` enforce the layers and size limits.
- Bundle size: a form control (`kuiInput`, `kuiTextarea`, `kuiCheckbox`, `kuiRadio`, `kuiSwitch`, `kuiSlider`, `kuiNumberInput`, `kuiSelect`, `kuiCombobox`, Date and Time Picker, OTP and Color Input) no longer pulls `kui-field` and the calendar, time picker panel and dropdown it could host into an application bundle. Controls read the field through an internal contract (`KUI_FIELD`) and the dropdown, calendar and time picker panel register themselves with the field they sit in, so `kuiInput` alone went from 73 kB to 3 kB of library code and `kuiSelect` from 86 kB to 33 kB. `KuiField.getDropdown()`, `getCalendar()` and `getTimePickerPanel()` keep working; they now find the part anywhere inside the field, not only among its direct content. Module-level initialisers are annotated or lazy, so merely importing the library costs less (`kuiBadge` 5 kB to 2 kB).
- `kui-dropdown` closes after a date pick in a projected `kui-calendar` through a bubbling `kui-picked` event the calendar dispatches, not by reading the calendar's class names; `kui-calendar-range` still keeps the panel open. `provideKikitaUi` now lives in `lib/root`; the public import is unchanged.
- **Behavior (API):** Date Picker formats and parses the numeric layout of the locale (`10/03/2026` in `en-US`, `03.10.2026` in `ru-RU`) instead of a fixed `dd.MM.yyyy`, and its placeholder is built from the `datePicker` messages in the same order. Parsing reads three digit groups, so `3.1.2026` is accepted. Set `format="dd.MM.yyyy"` or `defaults.datePicker.format` to keep the old layout.
- **Behavior (API):** Time Picker (and its panel) defaults to the locale's hour cycle (`12h` in `en-US`, `24h` in `ru-RU`) and uses the locale's separator, day period text and position; typing accepts the locale's `AM`/`PM` text and ASCII `am`/`pm`. Set `format="24h"` or `defaults.timePicker.format` to keep the old default.
- **Behavior (API):** Calendar and Calendar Range name every day button with its full localized date (`Saturday, October 3, 2026`) instead of the bare day number, write the heading with one `Intl` month-and-year format (`2026年10月`), read the first day and the weekend from `Intl.Locale#getWeekInfo()` (with a static fallback), and mark the weekend of the locale instead of always Saturday and Sunday. `getKuiCalendarLocaleText` gains `weekend` and no longer caches in module scope.
- **Behavior (API):** The default chart `valueFormat` is the locale's compact notation (`1.2K` in English, `1,5 Mio.` in German); File Upload sizes use `Intl` units (`2.5 MB`, `340 kB`, was `KB`) and a percent format; Pagination, Carousel, Media Viewer and OTP positions are formatted with the locale (`1,234`). The error for too many files reads `Maximum 1 file` for one.
- **Behavior (API):** `provideKuiLocale` (was `kuiProvideLocale`) returns `Provider[]` (was one `Provider`) and sets the locale of a `KuiI18n` level. `KUI_LOCALE` remains the root source (request, transfer state, navigator). A requested locale is checked against the runtime's `Intl` and falls back to `en-US` instead of the host's default locale. `LOCALE_ID` is not read implicitly; use `locale: () => inject(LOCALE_ID)`.
- **Behavior (API):** Inputs that carried an English default (`ariaLabel` of Pagination, Carousel, Menu, Popover, Tree, OTP Input and the select cell and header, `closeLabel` of Alert, `label` of Avatar Group and Loader, `placeholder` of Command Palette and Date Picker, `errorLabel` of Tab) are `undefined` when omitted. The rendered default is unchanged.
- The internal `KUI_CALENDAR_NAVIGATION_LABELS` constant and the Date Picker `formatDisplayDate` / `parseDisplayDate` helpers are removed; chart `formatCompact` is no longer used.

- The default Lucide icon set is read at a pinned `lucide-static` version (`1.51.0`, was the floating `@1`) and the fetched file is converted to glyph data with the same allowlist instead of being inserted as trusted HTML, so a replaced or compromised file cannot inject script. Every icon of the set passes unchanged. Names that are not Lucide kebab-case names resolve to nothing without a request. Allow `connect-src https://cdn.jsdelivr.net` in a Content Security Policy, or use `createKuiLucideResolver({ baseUrl })`. **Behavior (API):** `KuiIconSource` stays the markup string type; resolvers and registries may now also return `KuiIconGlyph` (`KuiIconContent`).
- Close, remove, clear, chevron, status and similar marks of Dialog, Drawer, Alert, Toast, Chip, Select, Combobox, Date Picker, Time Picker, Color Input, Calendar, Calendar Range, Carousel, Tabs, Pagination, Accordion, Tree, Breadcrumbs, File Upload, Stepper, Command Palette, Media Viewer, Splitter, Link and the Confirm dialog are drawn by one internal renderer instead of hand-written inline SVG. Default shapes, sizes and weights are unchanged. The internal `kui-chrome-icon-paths.util` module is removed.

- **Behavior (breaking):** the `kui-otp-input` input `readOnly` is now `readonly`, the name the Signal Forms contract binds, so `[formField]` now makes the cells read-only from a `readonly` field state. Rename `readOnly` to `readonly` in templates; there is no alias.
- `kui-otp-input` `autoFocus` now focuses the first cell that can take focus, focuses again each time it changes from `false` to `true`, and skips a disabled group. The Command Palette focuses its search input on the render hook instead of a microtask. Both use the new `kuiAutoFocus` focus logic.
- The native controls (Input, Textarea, Checkbox, Radio, Switch, Number Input, Color Input, Slider, Select, Combobox, Date Picker, Time Picker) take their host id, invalid state and `aria-describedby` from one internal helper instead of separate copies; behavior is unchanged apart from the Select fix below.
- Toast: `defaults.toast.position` and `defaults.toast.maxVisible` now follow runtime changes of the default instead of being read once when the region is created. A `setPosition()` call is kept until the position default changes again.
- Carousel: the internal slide `id` and `aria-label` are signals; no public API changes.
- **Behavior (breaking):** component defaults moved from six injection tokens to the single `KuiDefaults` mechanism. A nested provider now merges with its parent per property; before, `kuiProvideFieldOptions`, `kuiProvideSelectOptions`, `kuiProvideComboboxOptions` and `kuiProvideButtonOptions` replaced the whole parent object. The global control size is now reactive: changing `defaults.size` updates components already rendered. Providing `KIKITA_UI_OPTIONS` directly no longer sets the default size; use `provideKuiDefaults({ size })` for a subtree.
- `KuiButtonOptions` now describes one button's options; the old `{ button, iconButton }` shape is `KuiButtonProviderOptions` and `KuiButtonPrimitiveOptions` is `KuiButtonBaseOptions`. `KikitaUiDefaults` is a deprecated alias of `KuiComponentDefaults`.
- Deprecated, removal in 3.0: `kuiProvideButtonOptions`, `kuiProvideFieldOptions`, `kuiProvideSelectOptions`, `kuiProvideComboboxOptions`, `kuiProvideTooltipOptions`, `provideKuiToastOptions` (forward to `provideKuiDefaults`) and the root `provideKikitaUi({ tooltip })` option (use `defaults.tooltip`).
- **Behavior (fix):** the Toast region is shown in the browser top layer (a manual popover) while toasts are visible, and is raised above any dialog, drawer or other overlay that is open when a toast is added or opens while it is visible. With `@angular/cdk` 22 overlays live in the top layer, where `z-index` has no effect, so a toast (`z-index: 1100`) was hidden behind an open dialog. `--kui-z-toast` remains the fallback for browsers without the Popover API.
- New size tokens for parts that had literal pixel values: `--kui-slider-thumb-size`, `--kui-slider-thumb-size-active` and `--kui-slider-track-size` (the thumb radius still sets the track inset and the block padding), `--kui-progress-height`, `--kui-dialog-min-width-auto`, `--kui-dialog-icon-size`, `--kui-dialog-close-size`, `--kui-accordion-trigger-min-height-sm` and `-lg`, the Breadcrumbs ellipsis, icon and truncation sizes, `--kui-field-clear-icon-size`, and the input padding that clears the affixes of Select, Combobox, Date Picker and Time Picker (`--kui-<component>-padding-inline-end`, `-padding-inline-end-clearable`, `-padding-inline-start`). Every default equals the previous value, so nothing changes visually. Each component page lists them under Geometry Tokens.
- New layer tokens `--kui-z-overlay` (the CDK overlay container, backdrop and bounding box, `1000`), `--kui-z-dialog` (`520`, was a literal `100`), `--kui-z-dropdown` (`1000`) and `--kui-z-tooltip` (`9000`); `--kui-z-popover` is now applied to the Popover panel. These tokens order the layers only in a browser without the Popover API; see [docs/tokens.md](docs/tokens.md). `pnpm audit:static` fails on a layer `z-index` literal (100 or more) in component styles.
- Components adopt the new colour roles (Plan 14). Text and icons coloured by an accent read `--kui-color-<role>-text`; borders, outlines, bars and marks read `--kui-color-<role>-indicator`; text on a solid fill reads `--kui-color-<role>-on-fill`; interactive controls draw their rest border with `--kui-color-border-control` and their hover border with `--kui-color-border-control-hover`; placeholders read `--kui-color-text-placeholder`; text over overlays reads `--kui-color-on-scrim`. The Playground axe sweep runs `color-contrast` in the light and dark theme with no exclusion and no known violation.
- Added `--kui-color-state-hover` and `--kui-color-state-active`, translucent layers of the text colour. Hover and pressed fills of list options, menu items, calendar days, picker cells, tabs, ghost buttons and close buttons read them instead of `--kui-color-surface-sunken`, which is darker than the surface in dark mode and made a hovered item look like a hole. A menu item with keyboard focus draws the same inset focus frame as a listbox option.
- **Behavior (visual):** the default `warning` seed is now a burnt amber, `oklch(0.56 0.15 65)` (was the light gold `oklch(0.74 0.16 75)`), and the default `info` seed is darker, `oklch(0.53 0.14 215)` (was `oklch(0.58 0.16 215)`), so white text reaches 4.5:1 on every default solid fill. The Playground demo seeds for `success`, `warning` and `info` follow. Pass your own seeds to keep other colours; the generator still picks near-black text for a seed that is too light for white.
- Added forced-colors support (`@media (forced-colors: active)`, new `forced-colors.css`, imported last by `kikita-ui.css`): checked and indeterminate Checkbox, Radio and Switch, Slider track, fill and thumb, Progress, selected Calendar and Time Picker cells, Tabs indicator and pill, Segmented thumb, pressed Chip and Stepper states use system colours (`Highlight`, `HighlightText`, `ButtonText`, `GrayText`), so state no longer disappears in Windows High Contrast. Accent roles all map to `Highlight` there.
- **Behavior:** focus is a solid 2px `outline` in `--kui-color-focus` on every focusable part; rings drawn only with `box-shadow` are gone. `--kui-input-focus-ring` now defaults to `none` (an optional halo). New tokens: `--kui-input-focus-ring-color`, `--kui-slider-thumb-focus-ring-color` and `--kui-tab-panel-focus-ring-color`; `.kui-tab-panel:focus-visible` gets an outline.
- **Behavior (visual):** text on solid fills is white on every default accent (and near-black only on a consumer seed too light for white), in light and dark mode alike (the dark-mode fill is the same brand colour, not a lighter step); interactive control borders are stronger at rest; disabled and placeholder text use dedicated roles.
- Deprecated: `--kui-color-on-fill` (now constant white; use `--kui-color-<role>-on-fill`) and `--kui-color-primary-focus-ring` (use `--kui-color-focus`). Both are removed in 3.0.
- The generated theme style sheet is wrapped in the `kui.tokens` cascade layer, declared before `kui.base` and `kui.components`, so a variable a consumer writes outside any layer always wins over it regardless of source order.
- `provideKikitaUi()` sets `data-kui-density` on `<html>` from `seeds.density` (on the server too) unless the page already set it.
- The Tabs scroll fade no longer carries a literal colour as the fallback of `--kui-color-bg`.
- **Behavior:** `seeds.neutral` now drives the surface, border, text, skeleton and scrollbar roles. `--kui-neutral-1` to `--kui-neutral-12` are two scales, one per mode, defined in the light and dark blocks (step 12 is the text step in both modes) and tinted with the neutral seed's hue and chroma; `theme.palettes.neutral` is the light scale and the neutral variables are no longer part of `theme.paletteVariables`. With the default seeds only three decorative roles move, by at most a just-noticeable difference.
- **Behavior:** accent steps 1 to 5 and 7 to 12 are placed at fixed tones (CIE L\*) instead of fixed OKLCH lightness, so the contrast between steps no longer depends on the hue; step 6 is still the seed. For the default seeds the ramps move by at most 0.035 ΔE.
- **Behavior:** `--kui-color-<role>-fill-hover` and `-fill-active` are `color-mix()` expressions that move the fill away from its text colour (18% and 36% in light, 28% and 8% in dark) instead of references to fixed palette steps.
- **Breaking:** component tokens that only mapped a role onto a semantic or base token (for example `--kui-card-bg`, `--kui-btn-solid-bg`, `--kui-input-height`, 322 in total) are no longer defined by the generated stylesheet or returned in `createKuiTheme().component`. Each component now states the default in its own CSS as a fallback chain (`var(--kui-card-bg, var(--kui-color-surface))`), so an override set on an ancestor, at any level (component token, or semantic token such as `--kui-color-surface`), reaches the component. Previously these aliases were resolved on `:root`, and descendants inherited the finished value, so a semantic token set below `<html>` did not reach a component. Setting a component token works as before; reading one in your own CSS now needs a fallback because it has no value unless set. Literal tokens (`--kui-btn-gap`), the `--kui-type-*` roles and `--kui-btn-px` are still generated.
- Components no longer declare their own public tokens on their element. 123 tokens such as `--kui-alert-radius`, `--kui-badge-height`, `--kui-carousel-dot-bg` and `--kui-link-color-primary` used to be set by the component (per size, appearance or state) and then read back, so a value set on an ancestor lost to the component's own declaration. The per-variant defaults now live in private `--_kui-*` variables and the public token wins when it is set, at any level. Tokens a component deliberately assigns to the controls it contains (for example `--kui-btn-height` from Button Group, `--kui-btn-px` from density) are unchanged. `--kui-badge-height`, `--kui-switch-width`/`-height`/`-thumb-size`/`-thumb-translate`, `--kui-radio-size`, `--kui-loader-size`/`-border-width`, `--kui-stepper-circle-size`, `--kui-tree-row-height`, `--kui-file-upload-item-height` and `--kui-file-upload-thumbnail-size` are no longer generated: their medium default now lives in the component CSS, so a size variant keeps working and an override still wins.
- `--kui-input-text` and `--kui-input-color` are now both honored by `kuiInput` and `kuiNumberInput` (the documented name was previously ignored).
- Button and Icon Button read the canonical `--kui-btn-solid-*` and `--kui-btn-soft-*` tokens, and the `danger`, `success` and `warning` appearances read `--kui-btn-<appearance>-bg*`, so overriding a documented token on an ancestor now restyles Button in that scope. Previously the default and `primary` appearances read compatibility aliases that resolved at `:root` and ignored scoped overrides, and `--kui-btn-danger-*` was never read. `--kui-btn-danger-fg` now sets the solid danger label color.

- **Behavior (visual):** every disabled state dims to one `--kui-opacity-disabled` (`0.5`); it was `0.4` (Chip, Calendar day, Time Picker option), `0.45` (Listbox option), `0.5` (Button, Icon Button, Segmented, Tabs, Field action), `0.55` (Checkbox, Radio, Switch, File Upload), `0.6` (Number Input) and `0.65` (Input).
- **Behavior (visual):** text line heights read the type roles instead of literals. Body text in Accordion, Dialog and Drawer is `1.6` (was `1.65`), the Popover description is `1.5` (was `1.55`), small supporting text (hints, errors, messages, tooltips, descriptions, subtitles) is `1.5` (was `1.4`), and single-line control and label text reads `--kui-line-height-control` (`1.3`).
- **Behavior (visual):** the Table header and the Stepper `sm` description are `--kui-text-xs-size` (`11px`, was `10px`), the File Upload `sm` extension label is `--kui-text-2xs-size` (`9px`, was `8px`), the Empty State title weight is semibold (`600`, was `650`), and uppercase labels use `--kui-type-overline-letter-spacing` (`0.06em`) instead of `0.3px`, `0.5px` and `0.8px`.
- **Behavior (visual):** exit animations of Dialog, Drawer, Dropdown, Menu, Popover and Tooltip use `--kui-duration-quick` and `--kui-ease-exit` (Dialog and Dropdown were `150ms` and `120ms linear`), the Tooltip enter is `--kui-duration-base` (was `180ms`), the Segmented thumb moves in `--kui-duration-normal` with `--kui-ease` (was `220ms` with a Material curve), and the Media Viewer image transition is `--kui-duration-base` (was `150ms`).
- **Behavior (visual):** the Table checkbox and the Slider tooltip read `--kui-radius-xs` (were `3px` and `5px`), so they follow the radius seed; the Table sort bar, Tabs indicator and Stepper line and circle read `--kui-border-width-heavy`.
- **Breaking (tokens):** the generated stylesheet no longer defines `--kui-btn-focus-ring-w`, `--kui-btn-focus-ring-off`, `--kui-btn-disabled-opacity`, the matching Checkbox, Radio, Switch, Avatar, Chip and Field action focus ring tokens, `--kui-chip-disabled-opacity`, `--kui-field-action-disabled-opacity`, `--kui-dialog-backdrop`, `--kui-drawer-backdrop-bg`, `--kui-command-backdrop-bg` and fifteen component font-weight tokens (`--kui-btn-font-weight`, `--kui-tab-font-weight`, ...). They remain hooks that you can set, and each defaults to a shared token in the component's CSS, so a change to the shared token is no longer shadowed by a copy on `:root`. Card, Segmented, Tabs and Table no longer read the Button focus ring hooks. See [Defaults That Moved Into CSS](docs/tokens.md#defaults-that-moved-into-css).
- Component styles no longer carry 301 literal fallbacks of global scale tokens (`var(--kui-space-4, 12px)`); for seven tokens the fallback disagreed with the real value. Weights, focus ring widths and offsets, disabled opacity, durations, easing and the Dialog, Drawer, Command Palette and Media Viewer scrims read tokens. The Dialog header reserves room for `--kui-dialog-close-size` instead of a literal `28px`, the Time Picker clear icon reads `--kui-field-clear-icon-size` like Combobox, Date Picker and Select, and the Input, Number Input and Color Input field outlines read `--kui-input-border-width-focus`, which nothing read before.
- Dropdown: the default panel height is the CSS token `--kui-dropdown-max-height` (`240px`) instead of a literal in TypeScript, and the viewport clamp no longer carries a second `32px` margin. The Color Input swatch before any valid value shows the default theme primary seed, not a stale copy of the old one.

### Removed

- The 1.x export names that carry a `Component`, `Directive` or `Service` suffix (74 names, listed in [docs/migration-v2.md](docs/migration-v2.md)); there are no compatibility aliases. `ng update` renames them for you.
- The injection tokens `KUI_BUTTON_OPTIONS`, `KUI_FIELD_OPTIONS`, `KUI_SELECT_OPTIONS`, `KUI_COMBOBOX_OPTIONS`, `KUI_TOOLTIP_OPTIONS` and `KUI_TOAST_OPTIONS`. Provide defaults with `provideKuiDefaults` or `provideKikitaUi({ defaults })`; inject `KuiDefaults` to read them. Include this in the v1 to v2 migration guide.
- Generated tokens that nothing read any more: the Button compatibility aliases `--kui-btn-bg`, `--kui-btn-bg-hover`, `--kui-btn-bg-active`, `--kui-btn-color`, `--kui-btn-secondary-bg`, `--kui-btn-secondary-bg-hover`, `--kui-btn-secondary-color`, `--kui-btn-outline-bg-hover`, `--kui-btn-ghost-bg-hover`, `--kui-btn-focus-ring-width`, `--kui-btn-focus-ring-offset` and `--kui-btn-focus-ring`, and the legacy Select chrome tokens `--kui-select-bg`, `--kui-select-border`, `--kui-select-border-hover`, `--kui-select-border-focus`, `--kui-select-border-error` and `--kui-select-radius` (deprecated in 1.x). Use the replacements listed in [docs/tokens.md](docs/tokens.md#removed-in-20).

### Fixed

- `kui-icon` no longer resolves a name from the prototype of a registry object (`name="constructor"` returned a function).
- `kuiAutoFocus` (and `kui-otp-input` `autoFocus`) now focuses its target in Firefox when the click that mounts it also disables the control that held focus. Firefox keeps focus on a disabled button, so the directive took it for a control the user was working in and stayed put; Chromium blurs the button.
- `kui-carousel` autoplay now also pauses while focus is on a page dot. The dots sit outside the slide region that carried the pause handlers, so a keyboard user on a dot saw the slides keep moving.
- `kui-otp-input` in Safari: clicking a filled cell keeps its content selected, so the next character replaces it. Safari collapsed the selection on mouse release and `maxlength` then dropped the typed character.
- `ng add --theme` scaffolds the current default `warning` and `info` seeds (`oklch(0.56 0.15 65)` and `oklch(0.53 0.14 215)`); it wrote the previous lighter seeds, so a new application did not match the default theme. A test now compares the scaffolded seeds with `DEFAULT_KUI_THEME`.

- Select: an `input[kuiSelect]` bound with `[formField]` showed `aria-invalid="true"` before the field was touched; it now follows the touched-gated state like every other control.
- Toast: a `persistent` signal that turns `true` now keeps the time left, so turning it `false` again resumes that time instead of restarting the full duration, as documented. Pointer leave no longer starts the timer of a toast that is persistent through a signal, `ref.update({ duration: undefined })` falls back to the configured default duration instead of a fixed 5000 ms, and destroying the region clears its pending close timers and completes the `closed$` and `action$` streams.
- A multiple Select keeps its panel open when an option is chosen with Enter or Space, as it already did for a click. The keyboard path ignored the Select rule and closed the panel whenever `closeOnSelect` was left at its default.
- Calendar and Calendar Range always have one Tab stop on a day: after the month changes, or when today is not in the open month, the grid used to have none and Tab skipped it.
- Calendar and Calendar Range months and years views move with the arrow keys, Home and End, and keep focus when a month or year is chosen.
- Color Input: a click anywhere on the field, including the padding around the text, focuses the text input and opens the picker.
- Slider shows its value while it has keyboard focus or is adjusted with the keyboard, not only on hover.
- A loading Button and Icon Button keep full opacity instead of being dimmed like a disabled one, and a `kuiLoader` placed inside a Button takes the button text colour.
- Chip examples use the `removable` icon or `kuiIconButton`, not a text cross.
- Calendar keeps keyboard focus on the day when an arrow key moves into another month; before, focus was lost to the page.
- Calendar Range moves focus one day per arrow key (it lagged one key behind) and previews the range while the keyboard moves.
- Color Input moves focus into the picker panel when it is opened from the keyboard, and returns it to the trigger on Escape; the panel was unreachable with Tab. The hue slider shows its focus on the thumb.
- Dropdown panels (Combobox, Select, Date and Time Picker) return focus to the control when they close after a selection made inside the panel, not only on Escape.
- Number Input step buttons that reach the minimum or maximum stay focusable (`aria-disabled`) instead of becoming natively disabled and dropping focus to the page.
- Text fields show one 2px focus frame: the border and a flush outline replace the border plus a detached outline, and a control inside a field group draws no frame of its own.
- The Color Input swatch no longer shows slivers of its checker background in the corners.
- `type="number"` fields built with `kuiInput` no longer show the browser's own up and down arrows; use `kuiNumberInput` for step buttons. Keyboard arrows still step.
- `type="search"` fields no longer show the browser's own clear cross, which differed between engines; add a `kuiFieldAffix` button when a field needs a clear control.
- The Slider thumb hover and active halo followed a hard-coded purple instead of the primary seed. It now mixes `--kui-color-primary-indicator`; the default moved from the generated `--kui-slider-thumb-shadow-hover` and `--kui-slider-thumb-shadow-active` values into the Slider style sheet, and both tokens still override it.
- The static audit now also rejects colour literals in the theme generator, except black, white, the categorical avatar and chart palettes and the fallback seed.
- The soft `danger` Button hover and active backgrounds in the light theme no longer render near-black (they read dark-theme palette steps in both themes); they now follow the same light tints as the `primary` appearance. Dark-theme values are unchanged.
- `KUI_LOCALE` on the server now follows the request's `Accept-Language` (falling back to `en-US`) instead of the host machine's `navigator.language`, and the browser's first render reuses that value through `TransferState`, so server HTML and hydrated DOM agree for every language. Responses now vary by `Accept-Language`; a cache in front of the server must send `Vary: Accept-Language`, or the app can pin a locale with `provideKuiLocale`.
- Component ids (Accordion, Carousel, Chart, Color Input, Command Palette, Dialog, Drawer, Dropdown, File Upload, Menu, OTP Input, Pagination, Popover, Splitter, Tabs, Time Picker, Tooltip and Field markers) are now numbered per Angular application, so server-rendered ids no longer depend on earlier requests and match the browser's.
- `provideKikitaUi` now sets the global `data-kui-scrollbars` mode on the server as well, so the server HTML carries it.
- Calendar, Calendar Range and Date Picker now render the server's date first during hydration and then follow the browser's date, so a server and browser on different days no longer leave two days marked as today. Once hydrated, an untouched visible month and focused day move to the browser's date.
- `kuiSlider` now renders initially configured endpoint labels, handles a native range maximum of `0`, and reflects its `disabled` input to the native control and wrapper.
- `kui-field` now generates control IDs per Angular application so SSR requests and hydration preserve label associations.
- `kuiCombobox` now respects `kui-field`'s touched-gated invalid state when used with Signal Forms.
- `kuiInput` now preserves a local size when its parent Field has a different size.
- `kui-skeleton` now disables its host-level pulse animation when reduced motion is preferred.
- `kui-menu` now applies `minWidth` to the visible panel as well as its CDK overlay pane.
- `kui-menu` closes immediately when reduced motion is preferred, without waiting for an exit
  animation that the reduced-motion stylesheet disables.
- `kui-drawer` reserves close-button space for titles rendered through a component portal and
  honors reduced-motion durations for both opening and closing panels and backdrops.
- `kuiDatePicker` preserves four-digit years from `0000` through `0099`, compares `minDate` and `maxDate` as inclusive local calendar days like `kui-calendar`, and initializes `viewDate` to the first day of the current month.
- `kui-calendar` now places its initial roving tab stop on a date in the displayed month, preferring the selected date, then today, then the first day of that month. This keeps a bound calendar keyboard-reachable when its displayed month differs from the current month.
- `kui-calendar` now moves DOM focus with its roving tab stop when keyboard navigation changes the focused date.
- `kui-calendar` and `kui-calendar-range` now render a complete ARIA grid: the weekday header row sits inside the `role="grid"`, day buttons are wrapped in `role="gridcell"` elements grouped into week `role="row"`s, and `aria-selected` moved from the day button to its gridcell. Layout and keyboard behavior are unchanged; consumer CSS that targets `.kui-calendar-grid > .kui-calendar-day` must use `.kui-calendar-day` or the new `.kui-calendar-week`/`.kui-calendar-cell` wrappers (which are `display: contents`). This resolves the axe `aria-required-children`, `aria-required-parent` and `aria-allowed-attr` violations.
- Escape now returns focus to the field control when it closes a `kui-dropdown` panel that held focus, so the Time Picker and Date Picker no longer drop focus to `<body>` when Escape is pressed inside the open panel. `KuiDropdown.setAnchor` takes an optional third argument naming the focus-return element; `kui-field` passes its control.
- `kui-carousel`'s slide track is now keyboard focusable while `draggable` is `true` (it is a scrollable region), with a visible focus ring; the region's arrow, `Home` and `End` keys then work from the track. This resolves the axe `scrollable-region-focusable` violation on the Carousel page.
- `kui-file-upload` no longer nests an interactive control inside its `role="button"` dropzone: the "Choose file" label is now presentational (`aria-hidden`, clicks still reach the dropzone), and the hidden native `<input type="file">` is `aria-hidden`. This resolves the axe `nested-interactive` and `label` violations; keyboard behavior and the dropzone's accessible name are unchanged.
- `kui-splitter` no longer nests its collapse button inside the focusable `role="separator"`: the separator is now an inner element of `kui-splitter-gutter` and the button is its sibling, which resolves the axe `nested-interactive` violation. Each `kui-splitter-pane` now renders its generated `id`, so the gutter's `aria-controls` points at an existing element instead of a missing one. The `kui-splitter-gutter` host no longer carries `role`, `aria-*` or `tabindex`; styling hooks on it are `data-kui-orientation`, `data-kui-disabled` and `data-kui-dragging`.
- `kuiColorInput` now leaves its native input unwrapped during server rendering and creates picker chrome in the browser, preventing SSR/hydration DOM mismatches.

### Changed

- `ariaLabel` is optional for `kui-carousel` and all four chart components. Each now supplies a
  chart- or slide-specific fallback accessible name; applications should continue to provide a
  content-specific label where available. `kui-empty-state` supports a description-only state, and
  `tr[kuiRow]` no longer requires `value` when it does not participate in row selection.
- `kui-progress` coerces a static numeric `value` attribute. Invalid values produce the existing
  indeterminate state instead of an invalid ARIA/CSS numeric value.
- `kui-avatar` and `kui-avatar-group` coerce static numeric palette/count attributes and retain
  finite, safe fallback behavior for invalid values.
- `kuiTimePicker` coerces static hour/minute/second step attributes and uses `1` for invalid or
  non-positive values.
- `kui-pagination` coerces static page-count attributes to finite integers and preserves zero for
  `siblingCount` and `boundaryCount`.
- `kui-otp-input` coerces a static `length` attribute and uses one cell for invalid or
  non-positive values.
- `kui-splitter-pane` normalizes static size percentages and bounds minimum sizes to `0`–`100`.
- `kui-carousel` coerces static slide-count and autoplay interval attributes with safe fallbacks.
- `kui-dropdown`, `kui-menu`, and `kui-popover` coerce static overlay offsets; Popover also
  normalizes its hover delay.

### Added

- Command Palette reports empty, whitespace-containing, and duplicate command IDs
  across groups in development builds. Stable consumer-owned IDs remain required;
  selection still emits the complete command item.

- `KuiLineChart` (`kui-line-chart`), `KuiBarChart` (`kui-bar-chart`),
  `KuiScatterChart` (`kui-scatter-chart`), and `KuiDonutChart`
  (`kui-donut-chart`): a new SVG chart family, built from Claude Design spec `09 Chart.dc.html`.
  Built ahead of the roadmap's original "wait for a real consumer" gate for Charts because a real
  consumer need now exists. Thin, type-specific public components share one internal engine (scale
  math, tooltip, keyboard navigation, alt-table) rather than one "kitchen-sink" component with a
  `type` prop -- the GitLab UI Pajamas architecture reference, though its own charts wrap ECharts,
  not a hand-rolled SVG renderer like this one (SVG was chosen specifically for native
  accessibility: every point/bar/slice is a real, focusable DOM node). `kui-line-chart`: `area`
  boolean (not a separate type). `kui-bar-chart`: `orientation` (`vertical`/`horizontal`, flips
  on-screen placement only -- `axes.x`/`axes.y` stay semantic) and `stacked` (diverging
  positive/negative stacking, like D3's `stackOffsetDiverging`; uniquely among the four types,
  hiding a series through the legend recomputes the stacked value-axis domain, since a collapsed
  stack's height genuinely changes). `kui-scatter-chart`: no `categories` input -- both axes are
  independent numeric domains from the data's own extent, deliberately not forced through `0`
  (unlike the other three types) since scatter plots typically correlate two unrelated measures;
  `bubble` boolean reads unscaled `r` from each point (Chart.js precedent), and every point/bubble
  gets an invisible hit-target circle at least 10 viewBox units in radius, layered under the
  (possibly much smaller) visible dot, for touch/pointer precision. `kui-donut-chart`: `slices`
  input replaces `series`; hiding a slice through the legend recomputes the remaining slices'
  shares and re-partitions the circle, the same "looks like the hidden item was never there" rule
  every other chart type's legend-hide behavior follows; a ring, not a filled disc (60% fixed
  inner-radius ratio); a single 100%-share slice renders as a true two-circle ring rather than an
  arc wedge, since SVG's arc command cannot close a full-circle arc seamlessly; no center text/sum,
  deferred, not invented, since no design source specifies one. Shared across all four:
  `series[].color`/`slices[].color` is optional, defaulting to a round-robin over eight literal
  `--kui-chart-series-*` theme tokens (a real categorical palette, distinct per light/dark theme,
  not aliases of existing semantic colors); the hover/focus tooltip is one shared CDK-overlay
  instance retargeted between marks (via CDK's public
  `FlexibleConnectedPositionStrategy.setOrigin()`), not an overlay per mark; on pointer hover it
  follows the cursor (`pointermove` retargets the overlay to a virtual `{x, y}` viewport-point
  origin, not the hovered mark's own element -- a donut slice's bounding box can be far from its
  visible wedge, so all four chart types anchor pointer interactions to the cursor instead);
  keyboard focus still anchors to the focused mark's element. `kui-bar-chart`: only the end of a
  bar actually away from the axis rounds (`--kui-chart-bar-radius`) -- every stacked segment's
  internal seam, and every bar's axis-touching end, stays square; rounding every corner uniformly
  cut visible notches into stacked bars' internal joins. `kui-line-chart`/`kui-scatter-chart`
  marks grow (`transform: scale(1.4)`, centered on the mark itself) on pointer hover;
  `kui-bar-chart` bars brighten (`filter: brightness(1.15)`) instead -- growing a bar would
  overlap its axis/grid/stack neighbors, which a point-like mark never has to worry about. On
  touch, tapping a mark pins the tooltip open (it stays up until an outside tap, `Escape`, or
  tapping a different mark, instead of the hover-follow model's `pointerleave`-hides-it, since a
  touch `pointerleave` fires almost immediately on release); the tooltip also now always renders
  at phone-narrow viewports (previously hidden by the same CSS rule that suppresses a purely
  decorative hover tooltip below 768px -- a chart tooltip is the primary way to read a value, not
  decorative). Hovering a mark/slice or its legend entry cross-highlights the other; `sm`/`md`/`lg` sizes set the SVG's nominal
  `viewBox` dimensions, scaled responsively by pure CSS (`width:100%;height:auto` +
  `preserveAspectRatio="xMidYMid meet"`) with no `ResizeObserver`/client-side width measurement; a
  shape-appropriate skeleton loading placeholder per type (a wavy-sparkline dot trail for
  `kui-line-chart`, a scattered dot cluster for `kui-scatter-chart`, a shimmering ring for
  `kui-donut-chart`, a var-height bar silhouette matching a Claude Design reference for
  `kui-bar-chart`) instead of a generic spinner; a shared dashed-border empty-state composition
  (from that same reference, not the kit's own `kui-empty-state`, whose anatomy doesn't match); an
  accessible alt-table with exact (not compact-formatted) values behind a "Table" toggle; and
  roving-tabindex keyboard navigation (arrows/Home/End) with `role="graphics-symbol img"` per
  WAI-ARIA Graphics Module guidance on every mark. `null`/`NaN`/`Infinity` in cartesian series data
  are gaps, never silently drawn as `0`. `KuiDonutChart`, hiding a slice through the
  legend recomputes the remaining shares and re-partitions the circle (a single 100%-share slice
  renders as a seamless two-circle ring rather than an unclosable arc wedge); the re-partition
  animates as an actual sweep around the rim -- each slice's shape (`d`, always drawn in its own
  local frame starting at angle `0`) and position (a separate `rotate(deg cx cy)` transform) are
  two independent CSS transitions, not one interpolated path string, since browsers interpolate
  `d` by linearly interpolating coordinates in a straight line, which visibly cuts through the
  donut's interior for a large repositioning instead of sweeping around it. Stacked `kui-bar-chart`
  bars also transition `x`/`y`/`width`/`height` smoothly on their own hide-recompute, instead of
  jumping straight to the new geometry. `KuiChartLegend` (`kui-chart-legend`) and
  `KuiChartLegendItem` (`kuiChartLegendItem`): every `kui-*-chart` component implements a
  new public `KuiChartLegendSource` interface (`legendItems`/`hoveredLegendId` signals,
  `toggleLegendItem`/`setHoveredLegendId` methods), so `kui-chart-legend` can render a chart's
  legend anywhere in the DOM instead of only inline, with a `kuiChartLegendItem`-projected
  `<ng-template>` replacing its default markup for full custom rendering -- the "headless legend"
  pattern common to chart libraries with external-legend support (amCharts, Recharts, MUI X
  Charts).
- `KuiSplitter` (`kui-splitter`) + `KuiSplitterPane` (`kui-splitter-pane`): a new
  draggable multi-pane layout, built from Claude Design spec `08 Splitter.dc.html`, following the
  W3C ARIA APG Window Splitter Pattern. `orientation` (`horizontal`/`vertical`, default
  `horizontal`), `disabled`, and `(sizesChange)` on the splitter; `size` (optional initial share),
  `minSize` (default `10`), and `collapsible` (first/last pane only) on each pane. Gutters are
  created and positioned by the splitter itself (`ViewContainerRef.createComponent` + `Renderer2`
  `insertBefore`, the same technique angular-split uses) since Angular content projection has no
  declarative way to interleave generated elements between projected sibling panes -- deferred
  until `afterNextRender` specifically to avoid an `NG0500` hydration mismatch against the
  gutter-free server-rendered DOM. Supports 2+ panes (each gutter only resizes the two panes
  touching it), nested splitters, and pointer drag + full keyboard (arrows/Shift-large-step/
  Home/End/Enter/Escape). No `[kuiSplitterThumb]` custom-thumb projection yet -- documented gap.
- `KuiCarousel` (`kui-carousel`) + `KuiCarouselSlide` (`[kuiCarouselSlide]`): a
  new horizontal slide strip, built from Claude Design spec `07 Carousel.dc.html`. The track is
  native scroll + `scroll-snap`, scrolled programmatically to the current slide rather than a
  hand-rolled transform animation. `[kuiCarouselSlide]` projects arbitrary content, the same
  content-projection shape `kuiTab`/`kuiTabPanel` use for `kui-tabs`. `itemsPerView` (default `1`),
  `loop` (default `false`), `autoplay`/`autoplayInterval` (default `false`/`4000`, always shows a
  visible Play/Pause and pauses on hover/focus), `showArrows`/`showDots` (default `true`/`true`),
  required `ariaLabel`, and a two-way `index` model. Prev/Next/Play/Pause reuse
  `button[kuiIconButton]` with static inline SVG chrome, matching `kui-pagination`/
  `kui-media-viewer`'s own essential controls. The dot picker follows the "tabbed carousel" ARIA
  pattern with roving tabindex and is capped to the reachable index range, not one dot per slide. A
  debounced `scroll` listener syncs `index` back from a manual drag/swipe of the track, so the dot
  picker and Prev/Next disabled state stay correct regardless of how the user moved the track.
  `draggable` (default `true`) adds a pointer-based mouse drag-to-scroll on top of native touch
  swipe -- one flag for both, since they're the same "drag the track" action from different input
  devices; `false` also switches the track to `overflow-x: hidden` so wheel/trackpad scroll can't
  move it either, not just the drag gesture. Mouse drag restores `scroll-snap-type` only after its
  release-triggered snap scroll actually settles (`scrollend`/timeout), and a new drag starting
  before that cancels the pending restore, avoiding an instant-jump artifact and a stuck-track race
  on a quick release-then-redrag that the Claude Design spec's own reference implementation has.
- `kuiMediaViewer()`: a new fullscreen photo lightbox opener, the same imperative shape as
  `kuiDialog()`/`kuiConfirm()`/`kuiDrawer()` on top of `KuiDialog`. Call it with
  `{ items, index? }` (`items: { id?, src, alt }[]`, `id` optional and defaulting to `src`) to
  open. For `items.length > 1` it renders prev/next navigation with boundary disabling, Home/End/
  Left/Right keyboard navigation, a live-region "N / total" counter, and a thumbnail strip; a
  single photo renders none of that chrome, only zoom and Close. Zoom in/out (`maxZoom`/
  `zoomStep`, default `3`/`0.5`) supports pointer-drag pan while zoomed (stopping cleanly once the
  pointer leaves the viewer or is released anywhere, including outside the browser window), mouse
  wheel/trackpad-pinch zoom, and continuous touchscreen two-finger pinch-zoom. Each photo shows a
  loading (`Skeleton`)/error (`EmptyState`) stage state while it loads. `onIndexChange` reports the
  viewed index on open and on every navigation. Photos only -- video is out of scope. Grid layout,
  per-tile multi-select, and any trigger element are the consumer's own composition around the
  opener, not part of its API.
- `KuiDialogSize` gained a `'fullscreen'` value (alongside `'auto'`/`'sm'`/`'md'`/`'lg'`): the
  panel fills the viewport with no radius, border, shadow, or padding of its own, for content that
  needs to own its full layout (used by `kuiMediaViewer()`'s lightbox).

- `KuiLink` (`a[kuiLink]`/`button[kuiLink]`): a new directive for inline interactive
  text -- navigation (`<a href>`) or a JS-driven action (`<button type="button">`, per MUI's
  accessibility guidance that a link with no real `href` should be a button). Composes
  `[kuiText]` internally via Angular's Directive Composition API (`hostDirectives`), exposing only
  its `variant` input -- no need to add `[kuiText]` separately in a template, and no duplicated
  type scale. `[kuiText]`'s own `tone` input is not exposed, so `tone` is unambiguous: it comes
  only from `[kuiLink]`. Supports `tone`
  (`default`/`muted`/`primary`/`success`/`warning`/`danger`, default `primary`; color is unaffected
  by hover/focus/active -- only underline thickness and a `:focus-visible` ring change),
  `variant` (`body-lg`/`body`/`body-sm`/`caption`, default `body`, forwarded to the composed
  `[kuiText]`), `underline` (`always`/`hover`/`none`, default `hover`, matching MUI `Link`'s axis
  by meaning), `iconStart`/`iconEnd` (name-resolved via `kui-icon`, the same insertion pattern
  `[kuiButton]` uses), `external` (defaults to `target() === '_blank'`; adds
  `rel="noopener noreferrer"` merged with any user-supplied `rel`, the library's own static
  external-link chrome glyph in the `iconEnd` slot unless `iconEnd` is set explicitly, and a
  visually-hidden "(opens in a new tab)" suffix in the accessible name), and `disabled`
  (`aria-disabled` + `tabIndex="-1"` + blocked click on `<a>`, the same convention `[kuiButton]`
  already applies for `as="a"`; native `disabled` attribute on a host `<button>`). No `visited`
  tone/state -- deliberate, not found in Taiga `tuiLink`, MUI `Link`, or the kit's own `Text`.

- `KuiTimePicker` (`input[kuiTimePicker]`) and `KuiTimePickerPanel`
  (`kui-time-picker-panel`): a new text-field-trigger + popup pattern for picking a time of day,
  the same composition `input[kuiDatePicker]` uses with `kui-calendar`. The panel renders
  scrollable hour/minute/(second) `role="listbox"`/`role="option"` columns, an AM/PM
  `kui-segmented` toggle (12h format only), and "Now"/"Done" footer actions
  (`button[kuiButton]`). Supports `format` (`'24h'`/`'12h'`, default `'24h'`), `hourStep`/
  `minuteStep`/`secondStep` (default `1`), `showSeconds` (default `false`), `minTime`/`maxTime`
  and `disabledHours`/`disabledMinutes`/`disabledSeconds` (same convention as `kuiDatePicker`'s
  `minDate`/`maxDate` -- disables the matching wheel cells and marks a typed/selected value
  landing on one `aria-invalid`), `clearable`, `disabled`/`readonly`/`invalid`, and `value`/`(valueChange)`
  as `Date | null` (only the hours/minutes/seconds fields are meaningful). Typing auto-inserts the
  `:` separator, clamps each hour/minute/second group into range as it's completed, and snaps to
  the nearest `hourStep`/`minuteStep`/`secondStep`; for `format="12h"` the `AM`/`PM` suffix is
  optional, defaulting from the value's previous period so a fully-typed value commits without
  waiting on it. When `kui-time-picker-panel` is a sibling of `input[kuiTimePicker]` inside the
  same `kui-field`, the directive auto-wires it (`value` both ways; the rest of the inputs above
  push-only) -- no manual binding on the panel is required. `kui-time-picker-panel` also works
  standalone (no `kui-dropdown` ancestor), the same way `kui-calendar` does, auto-detecting
  whether one is present to draw its own chrome or not. Selecting a column cell (click or arrow
  key) deliberately does not close the panel, so hours can be picked before minutes/seconds
  without the panel closing early; close explicitly with `Enter`/`Escape`/an outside click, or the
  panel's "Done" button. Implements the Angular Signal Forms `FormValueControl<Date | null>`
  contract, the same shape as `kuiDatePicker`. The leading clock affix icon is a new static chrome
  glyph (`KUI_CLOCK_CIRCLE`/`KUI_CLOCK_D` in `kui-chrome-icon-paths.util`), matching how
  `KUI_CALENDAR_D` is handled for `kuiDatePicker`.

- `KuiPagination` (`kui-pagination`): a new composite control for navigating pages of a
  long list or table -- page numbers, step forward/back, jump to first/last, and (with
  `variant="full"`) a "Showing X-Y of Z" summary and a rows-per-page picker. Composed entirely from
  existing primitives (`button[kuiButton]` for page numbers, `button[kuiIconButton]` for
  First/Prev/Next/Last, `input[kuiSelect]` for the rows-per-page picker), plus a static
  non-interactive ellipsis. Supports `variant` (`full`/`compact`/`simple`), `size`
  (`xs`/`sm`/`md`/`lg`, same scale as `Button`), `totalPages` (required), `currentPage`/`pageSize`
  (two-way models), `siblingCount`/`boundaryCount` page-window controls, `pageSizeOptions`,
  `totalItems`, and `disabled`. Deliberately a plain sibling of `table[kuiTable]`, never nested
  inside it -- the consuming page owns `currentPage`/`pageSize` and derives the table's page slice,
  the same composition Angular Material uses for `mat-paginator` + `mat-table`. First/Prev/Next/Last
  render as static inline SVG chrome (`kui-chrome-icon-paths.util`), not `IconButton`'s
  network-dependent, name-resolved `icon` input, the same as `kui-select`'s dropdown chevron.

- `KuiOtpInput` (`kui-otp-input`): a new composite control for entering a one-time
  verification code (SMS/email/authenticator) or PIN, as a row of single-character cells. Each
  cell renders the kit's own `input[kuiInput]` styling unmodified; the component owns roving
  keyboard navigation (auto-advance while typing, `Backspace` on an empty cell clears and
  refocuses the previous cell, `ArrowLeft`/`ArrowRight`/`Home`/`End` for focus movement), paste
  distribution of a full code across cells, and coordinated per-cell value state. Supports
  `length` (default `6`), `size` (`xs`/`sm`/`md`/`lg`, same scale as `Input`), `mask`
  (password-style cells), `integerOnly` (digits-only with a numeric keyboard by default, or
  uppercased alphanumeric for backup codes), `loading` (disables cells, blurs the entered code in
  place, and shows a centered `Loader` without changing the group's size), and
  `invalid`/`disabled`/`readOnly`/`autoFocus`. Implements `FormValueControl<string>` for
  `[formField]` on `kui-otp-input` itself (not on `kui-field`), the same pattern `kui-segmented`
  uses. `(complete)` fires once, with the completed value, when every cell becomes filled.

- `KuiAlert` (`kui-alert`): a new inline notification companion to `kuiToast()`. Renders
  directly in the page content flow instead of floating or auto-dismissing. Supports `neutral` /
  `info` / `success` / `warning` / `danger` appearances (reusing `kuiToast()`'s severity-to-icon
  mapping, rendered as inline SVG from `kui-chrome-icon-paths.util` -- the same synchronous,
  SSR-safe pattern `kuiToast()` uses for its own chrome) across `soft` / `outline` / `solid` shapes
  and `sm` / `md` sizes, optional `title` / `message`, an inline ghost `actionLabel` action, a
  closable `kuiIconButton` close control, and a full-width `banner` variant.
  `role="alert"`/`aria-live="assertive"` is used only for `danger`; every other appearance uses
  `role="status"`/`aria-live="polite"`, both always `aria-atomic="true"`. It is a controlled
  component: `(closed)` only notifies the consumer, it does not remove itself from the DOM.
  `KuiAlertTitle` (`[kuiAlertTitle]`), `KuiAlertIcon` (`[kuiAlertIcon]`),
  `KuiAlertMessage` (`[kuiAlertMessage]`), and `KuiAlertActions`
  (`[kuiAlertActions]`) let a consumer project custom title/icon/message/action content instead of
  the plain-string inputs, the same shorthand-input-or-projected-content pattern `kui-empty-state`
  uses for its icon/actions slots.

- `input[kuiDatePicker]` auto-discovers a sibling `kui-calendar` projected inside the same
  `kui-field` (via a new `KuiField.getCalendar()` accessor) and wires its `value`,
  `viewDate`, `minDate`, and `maxDate` automatically -- a paired calendar no longer needs manual
  `[value]`/`(valueChange)`/`[(viewDate)]`/`[minDate]`/`[maxDate]` binding. Manually binding those
  on the calendar still works unchanged; the auto-wire effects only write when the two sides
  actually differ, so an existing manual binding and the new auto-wire converge without looping or
  fighting each other. `kui-calendar`'s `minDate`/`maxDate` are now `model()` (were plain
  `input()`) to support this.
- `KuiCalendarRange` (`kui-calendar-range`): a new standalone date-range calendar with
  the same month/year/decade grid, keyboard navigation, disabled-date, and locale behavior as
  `kui-calendar`, selecting a `KuiDateRange | null` start/end pair instead of a single date.

### Fixed

- Link now uses the composed typography variant's line-height token instead of
  overriding it with the parent's line height, for both anchor and button hosts.

- `kui-calendar`'s value display used a hardcoded `monospace` font instead of
  `--kui-font-mono`.
- Removed redundant hardcoded fallback chains in `var(--kui-font-mono, ...)`/
  `var(--kui-font-sans, ...)` (`kui-color-input`, `kui-tooltip`, `kui-dropdown`)
  that duplicated the token's own value instead of relying on it.
- Replaced hardcoded `font-size: 9px` with `--kui-text-2xs-size` in
  `kui-calendar`, `kui-file-upload`, and `kui-table` (same value, now sourced
  from the token instead of a duplicated literal).

### Changed

- `kui-accordion` configuration fields (`mode`, `appearance`, and `size`) and `kui-dropdown`'s
  `closeOnSelect` are now read-only `input()` values. They no longer expose writable model outputs;
  mutable accordion state remains available through `expandedItems`.

- `kui-calendar` (`KuiCalendar`) is now single-date only. The `mode` input and the
  `KuiCalendarMode`/`KuiCalendarValue` types are gone; `value` is now `model<Date | null>`
  instead of `model<Date | KuiDateRange | null>`. Existing `mode="range"` usage migrates to the
  new `KuiCalendarRange` (`kui-calendar-range`), whose `value` is
  `model<KuiDateRange | null>`. `KuiDateRange` itself is unchanged and now documented as the
  value type of `kui-calendar-range`.

- `kuiNumberInput`'s `variant` input renamed its two values from the opaque `'a'`/`'b'` to
  `'stacked'`/`'split'`: `'b'` (side minus/plus buttons, the default) is now `'split'`, and `'a'`
  (stacked up/down arrows on the right) is now `'stacked'`. `KuiNumberInputVariant` narrows to
  `'stacked' | 'split'`. The generated container's variant modifier class is now
  `.kui-number-input--stacked` (was `.kui-number-input--a`); no modifier class change for the
  default `split` layout (was, and remains, unmarked).

## [1.8.0] - 2026-09-06

### Added

- `KuiChipDirective` gained a `removable` input that renders a default crossmark remove button
  (and a matching `removeLabel` input for its accessible name), so making a chip removable no
  longer requires hand-building a `button[kuiChipRemove]` with your own SVG or icon. Projecting a
  custom `button[kuiChipRemove]` (optionally combined with `kuiIconButton`) remains supported as
  the escape hatch for a fully custom remove control.

### Fixed

- `docs/chip.md`'s remove-action example rendered an empty, invisible button
  (`<button kuiChipRemove ...>...</button>` with a literal ellipsis instead of real content).
  Replaced with the `removable` input and a working `kuiChipRemove` + `kuiIconButton` example.
- Dialog and Drawer's close button rendered its crossmark via `<kui-icon name="x" />`, which
  fetches the icon markup from a CDN on first use. If that request is blocked or slow, the close
  button showed no icon. Switched to the same static inline-SVG chrome-icon pattern already used
  by Select/Toast/Stepper/Chip, matching this library's existing convention of never letting
  internal chrome depend on the network.
- `kui-table` switched from `border-collapse: collapse` to `border-collapse: separate` with
  `border-spacing: 0`. `collapse` silently disables `position: sticky` on `th`/`td` in
  Chromium/WebKit, which broke both the sticky header row (`.kui-th-group--sticky`) and the sticky
  first column (`.kui-th--sticky`/`.kui-cell--sticky`). All borders in this file are one-sided
  (`border-bottom`/`border-right`), so the visual result is unchanged. Also raised the z-index of
  a header cell that is sticky on both axes (row + column) above single-axis sticky cells so the
  corner cell no longer sits behind the rest of the sticky header row.
- `kui-calendar` range-start/range-end/range-middle hover selectors now include
  `:not(.kui-calendar-day--disabled)`, matching the specificity of the generic day hover rule so
  the intended primary-tinted hover wins by source order instead of falling back to the neutral
  `--kui-color-surface-sunken` fill. Also added a missing `--selected:hover` rule so hovering a
  single selected day no longer leaves `--kui-color-on-fill` text on a low-contrast gray
  background.

## [1.7.4] - 2026-08-31

### Fixed

- `kui-calendar` day/month/year cell hover no longer uses `--kui-color-surface-elevated`. Nested
  flat (`[flat]`) inside a `kui-dropdown`/`kui-popover` panel -- as `input[kuiDatePicker]` does --
  the panel itself is painted with that same token, so the hover fill was invisible. Hover now
  uses the new `--kui-calendar-day-hover-bg` token, defaulting to `--kui-color-surface-sunken`,
  which stays visible against both the standalone calendar's own `--kui-color-surface` and an
  elevated panel background.
- `kui-dropdown`'s existing `closeOnSelect` (default `true`) now also closes the panel when a
  `kui-calendar` day is picked -- matching the `input[kuiDatePicker]` composition shown in its
  own doc example, where nothing previously closed the popover after a date was chosen.
  `kui-calendar-range` is left open after the start day so the end day can still be picked;
  nothing yet auto-closes it once the range completes.

## [1.7.3] - 2026-08-31

### Fixed

- `--kui-z-toast` raised from `600` to `1100` so the toast region (appended to `document.body`)
  stacks above the Angular CDK overlay container (`z-index: 1000`) used by Dialog, Drawer, and
  other CDK-based overlays. Toasts fired while a modal is open were previously hidden behind it.

## [1.7.2] - 2026-08-31

### Fixed

- Dialog and Drawer backdrop dismissal now ignores clicks produced after a pointer interaction
  started inside the surface, so text-selection drags cannot close the modal accidentally.

- `kuiNumberInput` now uses the shared `--kui-input-*` control-chrome tokens for height, border,
  radius, background, text, placeholder, focus, and invalid states, matching `kuiInput` and
  `kuiInputGroup` customization behavior. Number-specific tokens remain available for its
  increment/decrement controls.

### Changed

- Toasts now support reactive `persistent` signals, in-place `KuiToastRef.update()` lifecycle
  updates, stable reference ids, service-level `dismiss()`/`dismissAll()`, and progress animation
  pause/resume in sync with hover-paused timers.

- `kuiTooltip` now defaults to an adaptive trigger: hover/focus for mouse input and tap for touch
  input. Added `KUI_TOOLTIP_OPTIONS`, `KuiTooltipOptions`, `KuiTooltipTriggerType`,
  `kuiProvideTooltipOptions`, and the local `triggerType` override for disabling or changing the
  behavior at app, component, or instance scope. Tap-open tooltips keep the existing tooltip
  surface and close on outside click, focus outside, second tap, or Escape.

- The legacy Select chrome tokens `--kui-select-bg`, `--kui-select-border`,
  `--kui-select-border-hover`, `--kui-select-border-focus`, `--kui-select-border-error`, and
  `--kui-select-radius` are now deprecated. They remain emitted in 1.x for compatibility, but
  `input[kuiSelect]` uses the shared `--kui-input-*` tokens; migrate before the legacy names are
  removed in v2.

## [1.7.1] - 2026-08-26

### Fixed

- `[kuiFieldAffix]` and `.kui-input-group > .kui-input` clipped descenders (`g`/`p`/`q`/`y`/`j`)
  again: `line-height: 1` on both (set in 1.7.0's predecessor to "pixel-match" the affix to the
  grouped `<input>`) shortened their line boxes below the font's glyph metrics while
  `overflow: hidden` cut off anything outside them. The match never actually held -- a native
  `<input>` under `block-size: auto` sizes from the UA's own form-control metrics, not the CSS
  line-height formula a plain `<span>` uses, so the two differ by several px regardless of this
  value. Both now use `line-height: 1.3`; `.kui-input-group` itself switched from `overflow: hidden`
  to `overflow-x: hidden` so it still clips an overflowing affix at its own border without also
  clipping the row vertically.

## [1.7.0] - 2026-08-25

### Added

- `kui-dropdown` now exposes a controlled `open` model for `[(open)]` binding. Imperative
  `open()`, `close()`, and `toggle()` methods remain available, and internal dismissal keeps the
  bound state synchronized.

### Fixed

- Standalone `kui-dropdown` options now close the panel after Enter/Space selection when
  `closeOnSelect` is enabled, matching pointer selection behavior.

## [1.6.1] - 2026-08-06

### Fixed

- A horizontal `kuiGroup` with more than one `kui-field` child only stretched one of them to fill
  the group's width, leaving the others content-sized. The fix in 1.4.4 pinned a field's column to
  `minmax(0, 1fr)` with five static `:has(kui-field:nth-child(N))` CSS rules keyed to the field's
  position -- with two or more fields present, more than one rule matched the same
  `grid-template-columns` property, and only the last one in cascade order won, so every field
  before it fell back to `auto`. `KuiGroupDirective` now reads its actual projected children at
  render time and builds the column list itself: every `kui-field` gets `minmax(0, 1fr)`,
  everything else stays `auto`, for any count, order, and mix of fields and buttons (including
  zero fields, which leaves the group on its original flex layout).
- Angular Signal Forms' native-control interop auto-wires a bound native control's `invalid` input
  straight from the field's raw, untouched-gated `state().invalid()` whenever `[formField]` is
  present (it does the same for any input named `disabled`/`required`/`readonly`/etc.). Every
  Kikita UI control that projects into `kui-field` -- `kuiInput`, `kuiTextarea`, `kuiCheckbox`,
  `kuiRadio`, `kuiSwitch`, `kuiSlider`, `kuiNumberInput`, `kuiColorInput`, `kuiDatePicker` --
  exposes a same-named `[invalid]` input for standalone use outside a field, and that name
  collision let Signal Forms silently override it, bypassing the touched gate 1.6.0 added to
  `kui-field` itself: a required field bound via `[formField]` rendered its control invalid (red
  border) immediately, before the user had touched it, even though the field's own error message
  correctly waited for `touched`. Each control now ignores its own `invalid` input in favor of
  `kui-field`'s already-gated `invalid()` whenever a Signal Forms field is projected into that
  field; the manual `[invalid]` override for standalone controls (no `kui-field`/`[formField]`) is
  unaffected.

## [1.6.0] - 2026-08-04

### Fixed

- `kui-field`'s `displayedError`/`invalid` computed signals read a projected Signal Forms field's
  `state().errors()`/`state().invalid()` directly, with no `state().touched()` gate. A `required`
  field wired to `[formField]` rendered its error styling and message immediately on first
  render -- before the user had focused or interacted with it at all -- instead of only after the
  field was touched, which is the gating pattern Signal Forms itself documents
  (`field().touched() && field().invalid()`). Both computed signals now additionally require
  `state().touched()` before surfacing an error. This is the single place error/invalid state is
  computed for every control that projects into `kui-field` (input, textarea, select, combobox,
  date-picker, number-input, etc.) -- none of them duplicate this logic themselves -- so the fix
  applies uniformly without touching any individual control.

### Changed

- `kui-tabs`'s `selected` model is deprecated in favor of `value`, and `kui-tree`'s `selected`
  model is deprecated in favor of `value`, matching the `value` convention already used by
  `kui-select`, `kui-combobox`, `kui-date-picker`, `kui-calendar`, and `kui-segmented` -- and the
  name `FormValueControl` requires if either component ever adds `[formField]` support.
  `selected`/`selectedChange` keep working on both, kept in sync with `value` using the same
  seeded-effect fix applied to `kui-segmented` in 1.5.1, and are planned for removal in the next
  major version.

## [1.5.1] - 2026-08-04

### Fixed

- `kuiButton` always wrapped projected content in a `.kui-button__label` span, even with no text
  (e.g. an icon-only `kuiButton` used instead of `kuiIconButton`, or a `kuiButton` whose label is
  conditionally hidden). `.kui-button__content`'s `gap: inherit` still applied between the icon and
  that empty label, so the icon sat off-center. `.kui-button__label:empty { display: none }` drops
  it from the flex layout so the gap isn't counted.

- `kui-segmented`'s `value`/`selected` two-way sync (added in 1.5.0 for the `FormValueControl`
  migration) ran two symmetric `effect()`s that each treated any mismatch between the two models as
  a change to propagate. Model inputs are only assigned by Angular after the constructor returns, so
  on first render one model still held its `''` default while the other already carried the
  consumer's real initial value -- whichever effect read that mismatch first blindly overwrote the
  real value with the other model's unset default. This broke every consumer still using the
  deprecated one-way `[selected]="x()" (selectedChange)="..."` pattern (two-way `[(selected)]`
  happened to mask it, since Angular rewrites the bound expression every tick): the initial selection
  -- and anything reacting to it, like a persisted theme toggle -- silently reset back to unselected
  on load. Each sync effect now seeds the still-default model from the other's real value only on
  its own first run, instead of both effects fighting over which value wins.

## [1.5.0] - 2026-08-04

### Added

- `kui-segmented` implements `FormValueControl<string>` and now takes `[formField]` directly for
  Signal Forms integration, matching `kui-select`/`kui-combobox`. Added `disabled`, `invalid`,
  `errors`, `touched` inputs and a `touch` output driven by `[formField]`.

### Changed

- `kui-segmented`'s `selected` model is deprecated in favor of `value` (the name
  `FormValueControl` requires); `selected`/`selectedChange` keep working, kept in sync with
  `value`, and are planned for removal in the next major version.

## [1.4.4] - 2026-08-03

### Changed

- A horizontal `kuiGroup` containing a `kui-field` now grows the field's column to fill the
  group's available width by default; button/icon-button columns stay content-sized. Previously
  every column in that grid layout was `auto` (content-sized), so stretching the group itself
  (`width: 100%`, a stretched parent grid/flex cell, etc.) left the extra space sitting empty
  after the last child instead of going to the field -- matching the pattern used by reference
  input-group implementations (a text control that grows next to buttons/addons that don't), it
  now requires no per-instance CSS from the consumer. Since the field's position among sibling
  buttons varies (leading icon buttons, trailing icon buttons, or both), the fill is expressed as
  five `:has()` + `:nth-child()` rules covering the field at column position 1 through 5, each
  pinning that one column to `minmax(0, 1fr)` and leaving the columns before it `auto`; a field
  beyond the fifth child falls back to the previous `auto`-sized behavior.

## [1.4.3] - 2026-08-03

### Fixed

- A collapsed `kuiGroup` containing a `kui-field` used `margin-inline-start`/`margin-block-start`
  on the second of each adjacent pair to overlap borders by 1px. In the grid layout that variant
  switches to (see the field-subgrid comment in `group.css`), CSS Grid sizes an `auto` column from
  the item's outer (margin) box, so that leading negative margin shrank the item's own column by
  1px below its content's true width -- invisible on a field/input, but it silently
  ellipsis-clipped the last character of a text button sitting in the next column. The overlap now
  anchors to `margin-inline-end`/`margin-block-end` on the earlier sibling (`:not(:last-child)`)
  instead, so the 1px always lands on whichever element comes first and never eats into a
  text-bearing button's own track.

## [1.4.2] - 2026-08-03

### Fixed

- Clicking `kui-field`'s auto-applied `.kui-input-group` chrome (from a projected `kuiFieldAffix`)
  outside the shorter native control -- the padding between the group's 40px border and the
  control's own text-line height -- did nothing instead of focusing the control, and the cursor
  stayed the default arrow there instead of hinting a click would focus text. Angular's
  class-selector directive matching only attaches to a _static_ `class="..."` string in a
  template, not a `[class.foo]` property binding, so `KuiInputGroupDirective` (which the group's
  chrome had been assumed to pick up automatically) never actually attached to `kui-field`'s
  control slot; `kui-field` now re-implements the same click-to-focus delegation directly, and
  `.kui-input-group` gets `cursor: text` so hovering that padding matches.
- A text `kuiFieldAffix` (`.kui-field-affix`) used a different `line-height` multiplier
  (`1.3`) than the grouped `.kui-input` beside it (`1`) at the same font size, rendering a
  ~1px-shorter box and a slightly misaligned text baseline between them; both now use `1`.

### Added

- `kuiFieldAffix` now auto-detects its look from the host element instead of requiring a separate
  directive per case: any `<button>` gets action styling, a `<kui-icon>` (or `<span kuiLoader>`)
  host gets icon styling with `aria-hidden`/`role`/`aria-live` left to that host to manage, and
  everything else gets muted text styling. `kuiFieldAffixIcon` and `kuiFieldAction` still work
  (now deprecated, planned for removal in the next major version) for markup written before this
  auto-detection existed.
- `kui-icon` now projects light-DOM content synchronously when `name`/`source`/`src` are all
  unset (`<kui-icon kuiFieldAffix><svg>...</svg></kui-icon>`) -- a synchronous escape hatch for a
  one-off `<svg>` that isn't worth registering in a shared icon set via `provideKuiIcons`.

## [1.4.1] - 2026-08-03

### Fixed

- `kui-field` now detects projected `kuiFieldAffix`, `kuiFieldAffixIcon`, or `kuiFieldAction`
  content and switches its control slot to shared `.kui-input-group` chrome (flex layout, one
  shared border) automatically. Previously callers had to hand-wrap that content in a
  `<div class="kui-input-group">` themselves, and forgetting it silently broke the layout (the
  affix rendered on its own line above the input instead of inside its border). The manual
  `.kui-input-group` class still works for custom field chrome the three directives don't cover
  (e.g. a loading spinner).
- `.kui-dialog-title` no longer inherits the browser's default `<h2>` block margins, which pushed
  the title off from the header's top/bottom padding.
- `kuiCard`'s `xs`/`sm`/`lg` sizes now derive their padding from the `--kui-space-*` spacing scale
  (`--kui-space-2`/`--kui-space-3`/`--kui-space-6`) instead of hardcoded pixel values, matching the
  already-tokenized `md` default and letting a themed spacing scale override them consistently.

## [1.4.0] - 2026-07-29

### Added

- `kuiIconButton` now supports `loading`, matching `kuiButton`. It replaces the icon (and any
  projected content) with a centered `kui-loader` spinner, disables the host the same way
  `disabled` does, and sets `aria-busy="true"` while keeping the button's footprint.

## [1.3.1] - 2026-07-28

### Fixed

- `kui-field` at the default `md` size no longer reserves `4px` of gap above and below the control
  row when the label and message rows are empty. The host's `grid-template-rows` gap used to apply
  uniformly between all three row tracks regardless of whether the label/hint/error rows had any
  content, so an unlabeled `md` field measured `48px` tall instead of the `40px` control height it
  visually contained. Spacing now lives on the label/hint/error elements themselves
  (`margin-block-end`/`margin-block-start`), so it only appears when those elements actually
  render.
- `kuiGroup` now supports `kui-field` as a group member, with or without a label, hint, or error.
  Previously `kui-field`'s host didn't match the group's
  `:where(.kui-button, .kui-icon-button, .kui-input)` selector, so a `kui-field` placed inside a
  `collapsed` group kept its own fully-rounded corners and broke the merged-border look; worse,
  when `kui-field` was the group's last DOM child, no sibling matched `:last-child` against that
  selector, so the true last button also lost its outer corner rounding. Separately, a sibling
  button next to a labeled/hinted/error `kui-field` had no way to vertically line up with the
  field's control: flexbox `align-items` only aligns box edges, and a field's outer box grows past
  its control whenever a label, hint, or error renders. A horizontal `kuiGroup` now lays its direct
  children out on a 3-row grid (label / control / message); plain buttons and inputs are pinned to
  the middle row, and a `kui-field` child becomes a CSS subgrid spanning all 3 rows so its own
  label/control/message content resolves against the group's shared row tracks. The group's
  collapsed-border rules also reach through `kui-field`'s host into its projected `.kui-input` for
  radius stripping/restoring and treat the field as a normal group member for adjacent-sibling
  spacing. Vertical groups are unaffected and keep their existing flex layout. Field-free groups
  stay on the original flex layout: grid's auto-column track sizing rounds sub-pixel widths
  slightly differently than flex, which was enough to reopen a 1-2px seam on the collapsed-border
  overlap between plain buttons.
- A `collapsed` group no longer widens its outer button columns when the group itself is
  stretched by its own container (a parent using `align-items`/`justify-items: stretch`, common in
  flex-column or grid layouts). Grid's `auto` column tracks absorb positive free space by default,
  so a stretched group distributed that leftover width into the near-empty button columns instead
  of leaving it as trailing space, visibly pushing buttons away from an adjacent `kui-field`.
- An invalid `kui-field` or `input[kuiInput]` inside a `collapsed` group no longer loses its red
  error border at the seam where it touches a non-invalid sibling. The collapsed-border overlap
  paints whichever sibling is later in DOM order on top of the shared 1px seam; when that later
  sibling was an ordinary button, its neutral border color silently covered the invalid color.
  Invalid controls now get their own stacking context (`position: relative; z-index: 1`) so they
  paint on top of neutral siblings on both sides regardless of DOM order.

## [1.3.0] - 2026-07-28

### Added

- `provideKikitaUi()` now also registers a built-in brand icon set (`KUI_BRAND_ICONS`) resolved
  locally alongside the default Lucide resolver. It currently exposes one icon, the Kikita UI
  wordmark glyph, available as `<kui-icon name="kikita-brand" />` with no extra setup. Disabled by
  `icons: false` like the Lucide default.

### Changed

- `kuiText` typography classes (`.kui-display`, `.kui-heading-*`, `.kui-title`, `.kui-body-*`,
  `.kui-caption`, `.kui-overline`, `.kui-code`) now reset `margin: 0`. Previously the directive
  left the host element's user-agent margin untouched, so the same `variant` produced a different
  margin depending on the underlying tag (`p`/`h1`-`h6` vs `div`/`span`). Vertical spacing is a
  layout concern, not a typography one -- consumers control it explicitly (gap, layout
  primitives, or their own margin utility) instead of inheriting it implicitly from the tag.

### Fixed

- `kuiButton` truncates long labels correctly instead of hard-clipping mid-word: the projected
  text now lives in a dedicated `.kui-button__label` span carrying `text-overflow: ellipsis`,
  since `text-overflow` never applied on the flex-container `.kui-button__content` it used to sit
  on directly. Also raised the button's `line-height` from `1.2` to `1.4` (new
  `--kui-btn-line-height` token) so descenders (`g`, `p`, `y`) no longer get clipped by
  `overflow: hidden` at tight line-box heights.

## [1.2.0] - 2026-07-25

### Added

- `KuiDrawerSize` gains an `'auto'` value: the drawer sizes to its content instead of a fixed
  width/height preset (min 320px width for left/right, min 200px height for top/bottom).

### Changed

- `kuiDrawer()` now renders the `.kui-drawer-close` button itself, absolutely positioned
  top-right of the panel, when `closable: true` (the default). Drawer components no longer need
  to render the button manually; the header reserves space for it automatically so long, wrapping
  titles don't run underneath it. `drawerContext.closable` is retained for informational use only.
  If a drawer component still renders its own `.kui-drawer-close` (older manual markup), the
  container detects it and skips its own button instead of showing two.

## [1.1.0] - 2026-07-25

### Changed

- `kuiDialog()` now renders the `.kui-dialog-close` button itself, absolutely positioned
  top-right of the panel, when `closable: true` (the default). Dialog components no longer need
  to render the button manually; the header reserves space for it automatically so long, wrapping
  titles don't run underneath it. `dialogContext.closable` is retained for informational use only.
  If a dialog component still renders its own `.kui-dialog-close` (older manual markup), the
  container detects it and skips its own button instead of showing two.

## [1.0.0] - 2026-07-18

### Added

- ESLint is now part of the workspace quality gate, with Angular ESLint, TypeScript ESLint,
  sorted imports/exports, lint-staged autofix for TypeScript files, and `ng lint` targets for
  both the library and playground.
- `kui-icon` now accepts named size presets (`2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`) in
  addition to existing numeric pixel values and arbitrary CSS size strings.
- `kuiProvideButtonOptions()` and `KUI_BUTTON_OPTIONS` allow scoped defaults for Kikita UI button
  primitives. Configure ordinary buttons through `button` and icon-only buttons through
  `iconButton`.
- `docs/di-defaults.md` documents the dependency-injection default policy and precedence rules for
  future component work.

### Changed

- `provideKikitaUi({ defaults: { size } })` now applies to public size-enabled primitives when
  local size inputs are omitted. Components with narrower size unions apply only supported values;
  `kui-icon` is excluded because icon size is an icon-specific visual scale, not a Kikita
  control-size preset. Field and component-specific providers still win over root defaults, and
  local inputs remain strongest.
- `KuiFieldOptions`, `KuiSelectOptions`, and `KuiComboboxOptions` now share
  `KuiFieldControlOptions` for clearable field-control defaults, with `readonly` option
  properties.
- Removed the unused `KikitaUiDefaults.density` option. Density remains supported through theme
  seeds, where it actually affects generated CSS variables.

### Removed

- Removed internal `formatDisplayDate()` and `parseDisplayDate()` helpers from the package root
  export surface. Date formatting remains an implementation detail of `input[kuiDatePicker]`.

## [0.7.0] - 2026-07-18

### Changed

- **Breaking:** `kui-empty-state`'s `title` input renamed to `heading`. `title` collided with the
  global HTML `title` attribute -- Angular kept it as a literal DOM attribute alongside consuming
  it as the component input, so hovering anywhere over an empty state showed a native browser
  tooltip duplicating the visible heading. Update `<kui-empty-state title="...">` to
  `<kui-empty-state heading="...">`.

### Fixed

- `.kui-chip-label`'s `line-height: 1` clipped glyph descenders (g, p, y) under `overflow: hidden`
  when a chip's label text overflowed. Set `line-height: normal` on the label while the chip
  itself keeps `line-height: 1` for fixed-height centering.

## [0.6.3] - 2026-07-17

### Fixed

- Dialog demo close buttons used a hand-drawn inline SVG `x` glyph instead of the library's
  `kui-icon` component; switched to `<kui-icon name="x" />` (Lucide `x`) in `docs/dialog.md` and
  the playground dialog demos.
- `input[kuiDatePicker]`'s documented `kui-dropdown` usage set `panelWidth="content"`, which sizes
  the panel to `minWidth: anchor.offsetWidth` -- fine for panels narrower than their trigger, but
  `kui-calendar` has its own fixed width (`--kui-calendar-width`, 296px) and doesn't grow to fill
  extra space. On a wide field, `content` stretched the whole dropdown panel (backdrop included)
  to the input's width instead of leaving the calendar at its natural size. Switched every
  documented/demo date-picker `kui-dropdown` to `panelWidth="auto"`, which ignores the trigger's
  width entirely, matching `kui-color-input`'s picker.

## [0.6.2] - 2026-07-17

### Fixed

- `kuiButton`'s `iconStart`/`iconEnd` and `kuiIconButton`'s `icon` (added in 0.6.0) crashed the
  whole page under SSR/prerendering with `TypeError: e.hasAttribute is not a function`. Unlike
  `loading`, which is rarely `true` on first render, these are ordinarily static template
  attributes, so both server and client ran the same constructor-time Renderer2 DOM mutation
  (wrapping content, inserting the icon component) on first render. Angular's hydration
  reconciliation matches server DOM against the _compiled template_, not against whatever a
  directive mutates at runtime, so the server-rendered (already-wrapped) markup didn't match what
  the client's hydration pass expected, and it crashed. Both directives now skip this mutation
  entirely on the server (same `isPlatformBrowser` guard already used by `kuiNumberInput` for the
  same class of issue in 0.4.5) and apply it on the client only, after hydration completes. The
  icon/wrapper is absent from the initial server-rendered HTML and appears once client JS runs.

## [0.6.1] - 2026-07-17

### Fixed

- `[kuiFieldAffix]` clipped the descenders of letters like `g`/`p`/`y` because its line box
  (`line-height: 1`) was shorter than the font's actual glyph metrics while `overflow: hidden`
  clipped anything outside it. Its line-height now matches `.kui-input` (`1.3`).
- `[kuiFieldAffix]` never actually ellipsized overflowing text: `text-overflow: ellipsis` has no
  effect on flex containers, but the rule used `display: inline-flex`. Switched to
  `inline-block`, which is a valid `text-overflow` context; the now-unnecessary
  `align-items: center` on the flex-only rule was also removed.
- `.kui-input-group` had no `overflow: hidden`, so when a `[kuiFieldAffix]`'s own clipped width
  plus the input's minimum width exceeded the group's width, the affix visually spilled past the
  group's border instead of being clipped by it.

## [0.6.0] - 2026-07-17

### Added

- `kuiButton` now supports `iconStart` and `iconEnd` inputs that render a `kui-icon` resolved by
  name before/after the button's projected content, so consumers no longer have to hand-project
  `kui-icon` for the common case of a registered icon.
- `kuiIconButton` now supports an `icon` input that renders a `kui-icon` resolved by name as the
  button's content, for the same reason. Manually projecting `kui-icon` (for a `source` or `src`
  icon, for example) still works and is unaffected.

### Fixed

- `kui-icon` ignored its `size` input for any icon resolved by `name` (including the default
  Lucide resolver added in 0.5.0), rendering at the resolved SVG's own `width`/`height` attributes
  instead (for example 24x24 for every Lucide icon). The resolved markup is inserted via
  `[innerHTML]`, so Angular's template compiler never sees it and never stamps the component's
  view-encapsulation content attribute onto it; the scoped selector meant to size it
  (`.kui-icon__svg :where(svg)`) could therefore never match that node. The rule now uses
  `::ng-deep` to reach the injected SVG regardless of encapsulation, and `.kui-icon__svg` and
  `:host` now reset their default flex/grid-item minimum size to `0` so the icon can shrink below
  the resolved SVG's intrinsic size instead of flooring at it.

## [0.5.0] - 2026-07-17

### Added

- `kui-icon` now resolves unregistered names against a default Lucide icon set via
  `provideKikitaUi()`, lazily fetched from the jsDelivr CDN by name -- no icon package install
  required. Disable with `provideKikitaUi({ icons: false })`.
- `provideKuiIcons()` now accepts an async resolver function (`KuiIconResolver`) in addition to a
  static registry, so a custom icon set (or a different icon library entirely) can back
  `kui-icon` globally or scoped to a specific component's `providers`.
- `KikitaUiOptions.icons` (`'lucide' | false`) controls the default icon resolver.

### Changed

- `.kui-checkbox`'s checked/indeterminate marks are now Lucide's `check`/`minus` glyphs rendered
  as a `currentColor` CSS mask, replacing the previous hand-drawn border-corner checkmark and
  border-dash indeterminate mark. Native `<input>` elements can't have DOM children, so this uses
  `mask-image` instead of an embedded SVG.
- Library-internal chrome icons (chevrons, clear/close buttons, status glyphs, folder/file
  icons, etc.) across accordion, breadcrumbs, calendar, color-input, combobox, command-palette,
  date-picker, dialog, file-upload, select, stepper, tabs, toast, and tree now use real Lucide
  path data instead of hand-drawn approximations. These stay static inline SVG (not routed
  through the icon resolver), so internal chrome never depends on the network.

### Fixed

- `kui-toast`'s close button rendered its icon squeezed to half width -- the native `<button>`'s
  user-agent padding was never reset, and `box-sizing: border-box` (common in consumer app
  resets) shrank the content box below the icon's size. `.kui-toast-close` now resets
  `padding: 0`.
- Several internal "x" icons (select/combobox/date-picker clear buttons, stepper error state,
  toast close/danger) rendered with one diagonal stroke missing after being redrawn from two
  independent path segments joined into a single `d` attribute -- the second segment's relative
  `m` command was computed from the first segment's end point instead of from the origin, moving
  it outside the viewBox. Each now renders as two separate `<path>` elements, matching Lucide's
  own markup.
- `.kui-checkbox`/`.kui-radio` mark could render with an uneven 1px gap on one side (an odd pixel
  remainder can't split evenly no matter the centering method). Mark/dot size is now rounded to
  an even pixel count derived from the control's own size token, guaranteeing a symmetric gap
  regardless of the size variant.

## [0.4.6] - 2026-07-16

### Fixed

- `kui-command-palette` label highlights no longer introduce a visual gap
  between matched and unmatched label text.

## [0.4.5] - 2026-07-16

### Fixed

- `input[kuiNumberInput]` no longer mutates DOM during server rendering. The
  server output keeps the native `input[type=number]` in the template position
  so Angular hydration can match it, then the browser enhances it with the
  `.kui-number-input` wrapper and step buttons after hydration.
- `kui-tabs` line indicators now stay above the tab-list edge while hovered tab
  backgrounds render underneath, so the baseline is not visually cut out.
- `button[kuiTab][hasError]` reuses pre-rendered error affordances during
  hydration instead of appending duplicate error dots and screen-reader text.

### Added

- `kui-tabs` now supports the boolean `inverted` input. Horizontal tabs render
  panels above the tab list with the indicator on top; vertical tabs render
  panels before the tab list with the indicator on the start edge.

## [0.4.4] - 2026-07-16

### Fixed

- `th[kuiTh]`'s sortable header button no longer nests a duplicate `<button>` inside
  itself after Angular hydration. A hydrated client directive instance re-ran its
  one-time DOM-wrapping logic against DOM a server-side instance had already
  wrapped; it now detects and reuses an existing `.kui-th__sort-button` instead of
  wrapping it again. Fixes an axe `nested-interactive` violation on every sortable
  table under SSR/prerendering.
- `input[kuiNumberInput]`'s imperative DOM wrapping (container + step buttons via
  `Renderer2`) is a known SSR/hydration incompatibility in this release:
  Angular's hydration node-matching can mismatch the directive's host against
  the wrapper it built, leaving a stale server-rendered input nested inside a
  second, client-built wrapper with no accessible label. Consumers using SSR
  should skip hydration for views containing `kuiNumberInput` in 0.4.4.

## [0.4.3] - 2026-07-16

### Changed

- Package now publishes to the public `registry.npmjs.org` instead of
  `npm.pkg.github.com`, under the MIT license. GitHub Packages required an
  authenticated `npm install` for every consumer regardless of repository
  visibility, which blocked anonymous `npm i @kikita-labs/ui`.

### Fixed

- `provideKikitaUi({ scrollbars: 'styled' })` no longer throws during server
  rendering. Its `ENVIRONMENT_INITIALIZER` unconditionally wrote to
  `document.documentElement.dataset`, which crashed Angular's build-time route
  extraction/prerender pass (that pass provides a `DOCUMENT` without a real
  `documentElement`). Now guarded with `isPlatformBrowser()`, matching the
  existing guard pattern in `kui-toast.service.ts`.

## [0.4.2] - 2026-07-15

### Fixed

- `kuiDropdownFor`: opening the panel (mouse or keyboard) now always moves focus onto the first
  selectable option, per the ARIA APG listbox popup pattern -- previously `tabindex="-1"` options
  were unreachable by keyboard after a mouse-opened panel (axe `scrollable-region-focusable`).
- `kui-dropdown` panel now gets an `aria-label` borrowed from the trigger's own accessible name
  when it has none of its own (axe `aria-input-field-name`).
- `kui-field`: added a keydown fallback (ArrowDown/ArrowUp/Enter/Space open + focus first/last
  option) for dropdowns wired without `kuiSelect`/`kuiCombobox` (e.g. a plain `input[kuiInput]` +
  `kui-dropdown` pair) -- that combination had no keyboard support at all before, only mouse-click
  open.

## [0.4.1] - 2026-07-15

### Fixed

- `kui-scroll` docs example now includes `tabindex="0"` so scrollable regions stay
  keyboard-focusable (axe `scrollable-region-focusable`).
- `kui-drawer` panel now renders as `<div role="dialog">` instead of `<aside>`, whose
  implicit role does not permit `role="dialog"` (axe `aria-allowed-role`).
- `.kui-dialog-body` text now uses the primary text color instead of the secondary tone, and
  `soft`-shape button text was darkened one palette stop, fixing color contrast below 4.5:1 on
  dialog body copy and soft buttons (axe `color-contrast`).

## [0.4.0] - 2026-07-15

### Added

- Typography primitive: semantic role classes, text tone utilities, generated `--kui-type-*` /
  `--kui-font-weight-*` theme tokens, and the `kuiText` directive.

### Changed

- `kuiButton` loading state now keeps the original content in layout, fades it out, and centers
  the spinner over the button so button size does not shift while loading.

### Fixed

- `kui-field hideErrors` now hides explicit and projected error messages while keeping invalid
  state.
- `kuiButton` text no longer clips descenders like `g` and `p`.

## [0.3.1] - 2026-07-12

### Fixed

- `kui-color-input`'s copy-value button used a non-existent `data-kui-appearance="ghost"`
  attribute (the real API is `data-kui-shape`), so it silently rendered as a solid button
  patched with hardcoded `color`/`padding-inline` overrides to fake the ghost look. Now uses
  `data-kui-shape="ghost"` and the overrides are gone.
- `kuiTooltip` (and `kui-color-input`'s internal swatch/trigger/preset/copy tooltips) could
  pop open on programmatic focus -- e.g. a `kui-popover` auto-focusing its first focusable
  child on open -- even though the user never hovered or tabbed to the element. Tooltips on
  focus now require `:focus-visible`.
- `sticky` on `th[kuiTh]` and `tr[kuiThGroup]` had no effect when used as a bare boolean
  attribute (`<th kuiTh sticky>`) because the input lacked a `booleanAttribute` transform, so
  the attribute's `""` string value was falsy. Both now use `input(false, { transform:
booleanAttribute })`.

## [0.3.0] - 2026-07-11

### Added

- `kuiButton` gains a `loading` input: shows a `kuiLoader` spinner before the button content,
  sets `aria-busy="true"`, and behaves like `disabled` (blocks clicks, removed from tab order).

### Fixed

- `kui-loader` no longer collapses into an oval when its flex container shrinks it (e.g. a
  wrapped, multi-line `kuiButton` label); it now sets `flex-shrink: 0`.

## [0.2.0] - 2026-07-11

### Changed

- **Breaking:** `data-kui-density` no longer affects control height. Height is controlled only
  by `data-kui-size` (`--kui-control-height-*`); density now rebinds `--kui-btn-px`/
  `--kui-input-px` only. `--kui-btn-height-compact`, `--kui-btn-height-regular`, and
  `--kui-btn-height-comfortable` are removed; `--kui-btn-height` now resolves to
  `--kui-control-height-md` unconditionally.
- Fixed: `kuiButton`, `kuiIconButton`, `kui-segmented`, and `kui-tabs` now match `kui-input`
  height (40px) at the default `md` size instead of falling back to the density-driven 32px.

## [0.1.5] - 2026-07-11

### Changed

- **Breaking:** `kuiButton` and `kuiIconButton` now expose independent `shape` (`solid`, `soft`,
  `outline`, `ghost`) and semantic `appearance` (`primary`, `danger`, `success`, `warning`)
  inputs. Existing `appearance="soft|outline|ghost"` usages must move those values to `shape`.
  Every shape can now be combined with every semantic appearance.
- Segmented control padding now defaults to `2px` instead of `4px`.

## [0.1.4] - 2026-07-11

### Added

- `kui-file-upload`: file picker with a drag-and-drop `dropzone` variant or a `compact`
  button-trigger variant, `single`/`multiple` selection mode, client-side `accept`/`maxSize`/
  `maxCount` validation, image thumbnail previews, and a file list with pending/uploading/success/
  error rows. Controlled via a two-way `files` model and a `(retry)` output; no upload transport is
  built in.
- `kui-tree`: hierarchical navigation/selection list with `display` and `checkable` modes,
  indeterminate checkbox cascading, lazy-loaded children via `loadChildren`, and roving-tabindex
  keyboard navigation (arrow keys, Home/End, type-ahead).

### Fixed

- `button[kuiButton] appearance="outline"` (and `[kuiIconButton] appearance="outline"`) now uses
  the neutral `--kui-color-border`/`--kui-color-text` tokens for its border and label, matching
  the Claude Design Button spec. It previously resolved `--kui-btn-outline-border`/
  `--kui-btn-outline-fg` to `--kui-color-primary-fill`, rendering outline buttons with a colored
  brand border/text instead of a neutral one.
- `.kui-checkbox` now styles the native `:indeterminate` state (a dash mark), which was previously
  unstyled and rendered as a plain unchecked box.

## [0.1.3] - 2026-07-10

### Fixed

- `kuiTooltip`: fixed a regression from the CDK Overlay migration in 0.1.2 that pinned every
  tooltip to the top-left corner of the viewport instead of its anchor.

## [0.1.2] - 2026-07-10

### Changed

- Tooltips now render through CDK Overlay instead of appending DOM nodes to `body`, so they layer
  correctly above CDK popover/dropdown surfaces and share the same overlay stack behavior.

### Fixed

- `kui-popover`: click and hover triggers can reopen immediately while the close animation is
  still running, fixing fast close/reopen interactions.
- `kui-popover`: `[trapFocus]="true"` now applies a real CDK focus trap and focuses the first
  focusable element when opened.
- `kui-menu`: pressing ArrowDown/ArrowUp after opening a menu with the mouse now moves focus to
  the first/last item instead of leaving focus on the trigger.
- `kui-dropdown`, `kui-menu`, `kui-popover`, `input[kuiColorInput]`, and `input[kuiSlider]` no
  longer rely on direct `window` access for viewport or pointer tracking, improving SSR safety.
- `input[kuiColorInput]`: generated swatches and copy action use Kikita tooltips instead of
  native `title` tooltips.

## [0.1.1] - 2026-07-10

### Added

- `kui-menu`: `placement` input (`'top' | 'bottom' | 'left' | 'right'`, default `'bottom'`),
  matching `kui-popover`'s placement model. Previously menus only ever opened below/above the
  trigger (flipping vertically); `left`/`right` were not possible. `menuAlign` now also applies
  to `left`/`right` placement (vertical start/end alignment along the trigger edge) in addition
  to its existing `top`/`bottom` meaning (horizontal alignment).
- `kui-calendar`: `--kui-calendar-width` CSS custom property (default `296px`). The calendar
  previously had a hardcoded width with no way to override it — e.g. to make a date picker's
  popover narrower or wider than the default.
- `kui-dropdown`: `width` input (any CSS width, e.g. `'320px'`). Overrides `panelWidth` entirely
  so any consumer (`kuiSelect`, `kuiCombobox`, a date picker, ...) can make its dropdown a
  specific width regardless of the trigger, not just the fixed `'anchor'`/`'content'`/`'auto'`
  sizing strategies.
- `input[kuiColorInput]`: now sets `spellcheck="false"`, `autocomplete="off"`,
  `autocorrect="off"`, and `autocapitalize="off"` on the native input itself, matching how
  `input[kuiSelect]` already sets its own ARIA attributes — consumers no longer need to add
  `spellcheck="false"` by hand to stop browsers spellcheck-underlining hex/oklch values.
- `kui-color-input`'s picker preset swatches are now labeled by the semantic seed role they
  match (Primary/Neutral/Success/Warning/Danger/Info), via `title` (native tooltip) and a more
  descriptive `aria-label` — previously they were unlabeled color swatches with no indication
  of which theme seed each corresponded to.

### Changed

- Removed `NgZone`/`runOutsideAngular`/`zone.run` from `kui-dropdown`, `kui-menu`, `kui-popover`,
  and the shared `kui-floating-panel.util` dismissal helper — dead weight under
  `provideZonelessChangeDetection()`, where zone.js isn't loaded and these calls were inert
  shims. Signal writes drive change detection directly now.

### Fixed

- Docs: clarified that `kui-dropdown`'s `panelWidth` is a plain input consumers already control
  directly in their own template (e.g. switching a date picker's `kui-dropdown` to
  `panelWidth="anchor"`), and that doing so alone doesn't shrink `kui-calendar` itself (it has a
  fixed width) — use the new `--kui-calendar-width` custom property for that.
- `kui-popover`: a `hover`-triggered popover reopened itself immediately after closing (visually
  stuck open/focused until the pointer left and re-entered the trigger). Closing any popover
  focused its trigger for keyboard/click accessibility, but for `hover` triggers that focus call
  itself fired `focusin` on the trigger, which the hover trigger directive treats as "reopen".
  Focus restoration on close is now skipped for `triggerType="hover"`.
- `kui-field`: control no longer collapses into the label row (leaving a phantom empty
  control-row track below it) when rendered without a `label`/`[kuiLabel]`. `.kui-field__label`
  and `.kui-field__control` now have explicit `grid-row` placement instead of relying on
  DOM-order auto-placement.
- `kui-command-palette`: dialog no longer stretches to fill the full available backdrop height
  (`.kui-command-backdrop` was missing `align-items`, defaulting to `stretch`), which left a
  large block of dead space below the footer whenever the result list was shorter than
  `max-block-size: 78vh`. Backdrop now uses `align-items: flex-start` so the dialog sizes to its
  own content. `.kui-command__list` was also switched from `flex: 1 1 auto` to `flex: 0 1 auto`
  so it hugs its content and only scrolls once content exceeds its own max height.
- `kui-color-input`: picker popover is now viewport-safe and no longer a separate,
  independently-maintained CDK overlay. `input[kuiColorInput]` now opens its picker through a
  dynamically-created `kui-dropdown` instance (`panelWidth="auto"`, a new mode sized purely by
  content, ignoring the trigger's width) instead of its own hand-rolled
  `Overlay`/`FlexibleConnectedPositionStrategy`/`DomPortal` plumbing, so it inherits the same
  positioning, dismissal, and viewport-safety behavior as every other floating panel in the
  library rather than reinventing (and separately bugging out) the same logic.
- `kui-dropdown` / `kui-menu`: both panels could still render taller than the actual room
  available in the direction they opened, even after being clamped to `calc(100vh - margin)` --
  that cap is against the _whole_ viewport, not the space left between the anchor and the
  screen edge on the side the panel flipped to. Panels now measure their real rendered position
  and shrink `max-height` further whenever they'd still overflow. This clamp, and the panel's
  position, now also re-run on window resize (via a `window.resize` listener — a `ResizeObserver`
  on `document.documentElement` was tried first, but that only tracks the element's content box,
  not the viewport, so it silently never fires when page content is shorter than the viewport)
  and on scroll that only shifts the anchor without changing which side the panel is flipped to
  (previously only a `positionChanges`-triggered reposition re-ran the clamp, so scrolling open
  more room without a flip left a panel stuck smaller than it needed to be).
- `kui-menu` had no viewport-safety at all before this change (no max-height, no scrolling) --
  a long menu could render off-screen with no way to reach the rest of it. It now behaves like
  `kui-dropdown` in this regard, via `--kui-menu-viewport-margin`.
- Extracted the positioning/dismissal/viewport-clamp logic shared by `kui-dropdown` and
  `kui-menu` into `kui-floating-panel.util.ts` instead of each maintaining its own copy (and
  independently accumulating the same class of bugs, as above).
- `kuiMenuFor`: opening a menu via keyboard (Enter/Space on the trigger, or ArrowDown/ArrowUp)
  now moves focus onto the first/last item, matching `input[kuiSelect]`. Previously Enter/Space
  only toggled the menu open with focus left on the trigger, so arrow keys did nothing until the
  user tabbed in manually. A mouse click still opens without stealing focus onto an item.
- `input[kuiDatePicker]`: pressing ArrowDown while the calendar popover is already open now
  moves focus onto the day grid (its roving `tabindex="0"` cell) instead of doing nothing.
  ArrowLeft/Right still move the text caret, which is correct and unchanged.
- `kui-command-palette`: arrow-key navigation now scrolls the newly-active item into view.
  Unlike `kui-select`/`kui-menu`, the active item here is a CSS class on a roving index (focus
  stays on the search input the whole time), so there was no native `focus()`-triggered
  auto-scroll to rely on -- navigating to an item below the visible list left it selected but
  invisible with no indication where it went.

## [0.1.0] - 2026-07-08

### Added

- `kui-calendar`: inline month-grid date picker. Single/range selection, month/year/decade
  navigation, keyboard support, `minDate`/`maxDate`/`disabledDates`, `size` (`md`/`sm`), `flat`
  variant for nesting inside popover chrome, optional footer, and header/footer overrides via
  `[kuiCalendarHeader]`/`[kuiCalendarFooter]` content projection. `viewDate` two-way model and
  `showPrevNav`/`showNextNav` support driving linked calendar pairs.
- `input[kuiDatePicker]`: text-input directive (`dd.MM.yyyy` mask) pairing with `kui-calendar`
  in a `kui-dropdown` popover through a shared `value` signal. `minDate`/`maxDate`, `clearable`,
  `disabled`/`readonly`, Signal Forms `FormValueControl` contract. Known gap: `range` mode and
  a mobile bottom-sheet variant are not implemented yet.
- `KUI_LOCALE` injection token and `kuiProvideLocale()`: resolves month/weekday names and the
  first day of the week from `Intl`, no bundled locale data. Defaults to `navigator.language`.
- `kuiFieldAffix`, `kuiFieldAffixIcon`, `kuiFieldAction` directives: typed, documented
  replacements for the previously bare `.kui-field-affix` / `.kui-field-affix-icon` /
  `.kui-field-action` CSS class hooks used for custom prefix/suffix/action markup inside
  `.kui-input-group`.
- `kui-dropdown`: `panelRole` input (`'listbox' | 'dialog' | 'grid' | null`, default
  `'listbox'`) and `panelWidth` input (`'anchor' | 'content'`, default `'anchor'`) for panels
  with non-listbox content and/or their own intrinsic width (e.g. `kui-calendar`).

### Fixed

- `kui-dropdown` panels can no longer render taller than the viewport with no way to reach the
  overflow ("shrinks" while content spills outside it). The panel's effective `max-height` is
  now always `min(maxHeight, calc(100vh - margin))`, scrolling internally instead of clipping.
  Applies to every consumer (select, combobox, menu, date picker) with no per-instance opt-in.
- `kui-dropdown` now closes itself if its anchor scrolls fully out of the viewport, instead of
  rendering detached from a trigger the user can no longer see.
- `kui-dropdown`'s internal scroll (e.g. scrolling a tall calendar/listbox) no longer resets to
  the top mid-scroll. The document-capture scroll listener used to reposition the overlay
  reacted to the panel's own internal scroll events (capture-phase listeners receive scroll
  from descendants even though scroll doesn't bubble), racing with the browser's scroll commit.
- `.kui-input-group > .kui-input` now matches its sibling affixes' `line-height` (was inheriting
  the base `.kui-input` line-height, making the input taller than adjacent prefix/suffix text
  and misaligning them vertically).

## [0.0.9] and earlier

Not tracked in this file. See `git log` for history up to `efd5a45`.

[Unreleased]: https://github.com/kikita-labs/kikita-ui/compare/v2.3.1...HEAD
[2.3.1]: https://github.com/kikita-labs/kikita-ui/compare/v2.3.0...v2.3.1
[2.3.0]: https://github.com/kikita-labs/kikita-ui/compare/v2.2.0...v2.3.0
[2.2.0]: https://github.com/kikita-labs/kikita-ui/compare/v2.1.0...v2.2.0
[2.1.0]: https://github.com/kikita-labs/kikita-ui/compare/v2.0.0...v2.1.0
[2.0.0]: https://github.com/kikita-labs/kikita-ui/compare/v1.8.0...v2.0.0
[1.8.0]: https://github.com/kikita-labs/kikita-ui/compare/v1.7.4...v1.8.0
[1.7.4]: https://github.com/kikita-labs/kikita-ui/compare/v1.7.3...v1.7.4
[1.7.3]: https://github.com/kikita-labs/kikita-ui/compare/v1.7.2...v1.7.3
[1.7.2]: https://github.com/kikita-labs/kikita-ui/compare/v1.7.1...v1.7.2
[1.7.1]: https://github.com/kikita-labs/kikita-ui/compare/v1.7.0...v1.7.1
[1.7.0]: https://github.com/kikita-labs/kikita-ui/compare/v1.6.1...v1.7.0
[1.6.1]: https://github.com/kikita-labs/kikita-ui/compare/v1.6.0...v1.6.1
[1.6.0]: https://github.com/kikita-labs/kikita-ui/compare/v1.5.1...v1.6.0
[1.5.1]: https://github.com/kikita-labs/kikita-ui/compare/v1.5.0...v1.5.1
[1.5.0]: https://github.com/kikita-labs/kikita-ui/compare/v1.4.4...v1.5.0
[1.4.4]: https://github.com/kikita-labs/kikita-ui/compare/v1.4.3...v1.4.4
[1.4.3]: https://github.com/kikita-labs/kikita-ui/compare/v1.4.2...v1.4.3
[1.4.2]: https://github.com/kikita-labs/kikita-ui/compare/v1.4.1...v1.4.2
[1.4.1]: https://github.com/kikita-labs/kikita-ui/compare/v1.4.0...v1.4.1
[1.4.0]: https://github.com/kikita-labs/kikita-ui/compare/v1.3.1...v1.4.0
[1.3.1]: https://github.com/kikita-labs/kikita-ui/compare/v1.3.0...v1.3.1
[1.3.0]: https://github.com/kikita-labs/kikita-ui/compare/v1.2.0...v1.3.0
[1.2.0]: https://github.com/kikita-labs/kikita-ui/compare/v1.1.0...v1.2.0
[1.1.0]: https://github.com/kikita-labs/kikita-ui/compare/v1.0.0...v1.1.0
[1.0.0]: https://github.com/kikita-labs/kikita-ui/compare/v0.7.0...v1.0.0
[0.7.0]: https://github.com/kikita-labs/kikita-ui/compare/v0.6.2...v0.7.0
[0.6.2]: https://github.com/kikita-labs/kikita-ui/compare/v0.6.1...v0.6.2
[0.6.1]: https://github.com/kikita-labs/kikita-ui/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/kikita-labs/kikita-ui/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/kikita-labs/kikita-ui/compare/v0.4.6...v0.5.0
[0.4.6]: https://github.com/kikita-labs/kikita-ui/compare/v0.4.5...v0.4.6
[0.4.5]: https://github.com/kikita-labs/kikita-ui/compare/v0.4.4...v0.4.5
[0.4.4]: https://github.com/kikita-labs/kikita-ui/compare/v0.4.3...v0.4.4
[0.4.3]: https://github.com/kikita-labs/kikita-ui/compare/v0.4.2...v0.4.3
[0.4.0]: https://github.com/kikita-labs/kikita-ui/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/kikita-labs/kikita-ui/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/kikita-labs/kikita-ui/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/kikita-labs/kikita-ui/compare/v0.1.5...v0.2.0
[0.1.5]: https://github.com/kikita-labs/kikita-ui/compare/v0.1.4...v0.1.5
[0.1.4]: https://github.com/kikita-labs/kikita-ui/releases/tag/v0.1.4
[0.1.3]: https://github.com/kikita-labs/kikita-ui/releases/tag/v0.1.3
[0.1.2]: https://github.com/kikita-labs/kikita-ui/releases/tag/v0.1.2
[0.1.1]: https://github.com/kikita-labs/kikita-ui/releases/tag/v0.1.1
[0.1.0]: https://github.com/kikita-labs/kikita-ui/releases/tag/v0.1.0
