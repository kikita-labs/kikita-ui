# Calendar Range

`kui-calendar-range` is an inline month-grid date-range picker with month/year/decade navigation. It shares its visual grid, month/year/decade navigation, disabled-date handling, locale resolution, and keyboard behavior with [Calendar](./calendar.md) (`kui-calendar`), but selects a start/end pair instead of a single date: first click sets the start, hovering before the second click previews the range, second click commits it — the first click after a committed range starts a new one.

Header nav/title controls and the footer's "Today" button are `kuiButton` (ghost) underneath; the rule between the grid and the footer is `hr[kuiSeparator]`.

## Import

```ts
import { KuiCalendarRange } from '@kikita-labs/ui';
```

## Usage

```html
<kui-calendar-range [(value)]="selectedRange" />
```

`value` is a two-way model holding a `KuiDateRange | null`:

```ts
interface KuiDateRange {
  start: Date;
  end: Date | null;
}
```

`end` is `null` while the range is still open (only the start date has been picked).

### Disabled Dates

```html
<kui-calendar-range [minDate]="today" [(value)]="selectedRange" />
<kui-calendar-range [disabledDates]="[holiday1, holiday2]" [(value)]="selectedRange" />
<kui-calendar-range [disabledDates]="isWeekend" [(value)]="selectedRange" />
```

### Range Length

`disabledDates` can limit the length of the range: read the bound value in the predicate and disable the
days that are too far from the start. The grid updates after the first click, and the keyboard follows the
same rule. For at most 30 nights:

```ts
protected readonly range = signal<KuiDateRange | null>(null);
protected readonly tooFar = (date: Date): boolean => {
  const range = this.range();
  if (!range || range.end) return false;
  const nights = Math.abs(Math.round((date.getTime() - range.start.getTime()) / 86_400_000));
  return nights > 30;
};
```

```html
<kui-calendar-range [(value)]="range" [disabledDates]="tooFar" />
```

### Presets

A preset is a button of your own that sets the value and the shown month:

```ts
protected readonly range = signal<KuiDateRange | null>(null);
protected readonly month = signal(new Date(2026, 0, 1));

protected pick(start: Date, end: Date): void {
  this.range.set({ start, end });
  this.month.set(new Date(start.getFullYear(), start.getMonth(), 1));
}
```

```html
<button kuiButton type="button" (click)="pick(weekStart, weekEnd)">This week</button>
<kui-calendar-range [(value)]="range" [(viewDate)]="month" />
```

### Day Template

`ng-template[kuiCalendarDay]` draws the content of the day cells, same as
[Calendar > Day Template](./calendar.md#day-template). `selected` is `true` for the start and the end of
the range.

```html
<kui-calendar-range [(value)]="selectedRange">
  <ng-template kuiCalendarDay let-date let-day="day">
    <span class="app-day">
      <span aria-hidden="true">{{ day }}</span>
      <small>{{ priceOf(date) }}</small>
    </span>
  </ng-template>
</kui-calendar-range>
```

### Footer

```html
<kui-calendar-range showFooter [(value)]="selectedRange" />
```

Off by default. When enabled, adds a footer with the current value and a "Today" shortcut button.

### Custom Header / Footer

Project an element with `kuiCalendarHeader` or `kuiCalendarFooter` to fully replace the corresponding default block; the built-in one (including the `showFooter` toggle) only renders when nothing is projected.

```html
<kui-calendar-range [(value)]="selectedRange">
  <div kuiCalendarFooter class="my-footer">
    <button type="button" (click)="clearSelection()">Clear</button>
  </div>
</kui-calendar-range>
```

### Compact Size

```html
<kui-calendar-range size="sm" [(value)]="selectedRange" />
```

`sm` drops the border and padding, for embedding directly inside a sidebar or panel.

### Width

Fixed width (`296px` by default), overridable with `--kui-calendar-width`, same as `kui-calendar`. See [Calendar > Width](./calendar.md#width).

### Flat (No Own Chrome)

```html
<kui-calendar-range flat [(value)]="selectedRange" />
```

Strips the calendar's own background/border/padding. Use this when nesting it inside chrome that already draws those (a `kui-dropdown`/`kui-popover` panel) so the two don't stack into a double frame.

### Controlling The Displayed Month

```html
<kui-calendar-range [(value)]="selectedRange" [(viewDate)]="viewDate" />
```

`viewDate` (a first-of-month `Date`, two-way) drives which month the grid shows. Left unbound, it follows the month of `value.start` until the user navigates, and defaults to today's month.

`showPrevNav`/`showNextNav` (`boolean`, default `true`) hide the previous/next nav button — for pairing two linked calendars a month apart (one showing month N with only "previous", the other month N+1 with only "next"); not yet wired up as a built-in range popover, but available for custom layouts.

### Locale

Same `Intl`-driven locale resolution as `kui-calendar` — see [Calendar > Locale](./calendar.md#locale).

## Inputs

- `value`: two-way model, `KuiDateRange | null` (default: `null`)
- `viewDate`: two-way model, first-of-month `Date` driving which month is displayed
- `size`: `md | sm` (default: `md`)
- `flat`: `boolean` (default: `false`). Strips the calendar's own background/border/padding.
- `showWeekend`: `boolean` (default: `true`). Renders Saturday/Sunday in a muted color.
- `showFooter`: `boolean` (default: `false`). Renders the built-in value + "Today" footer.
- `showPrevNav` / `showNextNav`: `boolean` (default: `true`). Hide a header nav button.
- `minDate` / `maxDate`: `Date | undefined`. Dates outside the range are disabled, and so are the cells of
  the month and year views that have no day inside it.
- `disabledDates`: `readonly Date[] | ((date: Date) => boolean) | undefined`. Individual exceptions. The predicate may read signals; see [Range Length](#range-length).
- `dayClass`: `(date: Date) => string | null | undefined` (`KuiCalendarDayClass`). Extra classes of single day buttons, same as [Calendar > Per-Date Classes](./calendar.md#per-date-classes).
- `firstDayOfWeek`: `number | undefined`. First day of the week, from 0 (Sunday) to 6 (Saturday). Defaults to the week start of the locale.
- `locale`: `string | undefined`. BCP 47 locale tag overriding the locale of the nearest `KuiI18n` level for this instance.
- `messages`: `Partial<KuiCalendarMessages> | undefined`. Text overrides for this instance, the same group as Calendar.

## Provider Defaults

Set `defaults.calendarRange` once for the application or for a subtree:

```ts
// app.config.ts
provideKikitaUi({
  defaults: {
    calendarRange: {/* options below */},
  },
});

// a component, route or environment injector
providers: [
  provideKuiDefaults({
    calendarRange: {/* options below */},
  }),
];
```

| Option           | Values         | Description                                                                                                                 |
| ---------------- | -------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `size`           | `'md' \| 'sm'` | Calendar size. Takes precedence over the global `defaults.size`.                                                            |
| `flat`           | `boolean`      | Strips the calendar's own background, border and padding.                                                                   |
| `firstDayOfWeek` | `number`       | First day of the week, from 0 (Sunday) to 6 (Saturday), instead of the locale's week start.                                 |
| `showWeekend`    | `boolean`      | Shows Saturday and Sunday in a muted colour.                                                                                |
| `showFooter`     | `boolean`      | Shows the footer with the current value and the "Today" shortcut.                                                           |
| `showPrevNav`    | `boolean`      | Shows the "previous" navigation control in the header.                                                                      |
| `showNextNav`    | `boolean`      | Shows the "next" navigation control in the header.                                                                          |
| `previousIcon`   | `KuiIconGlyph` | Icon of the previous control. Takes precedence over `defaults.icons.previous`. See [Structural Icons](structural-icons.md). |
| `nextIcon`       | `KuiIconGlyph` | Icon of the next control. Takes precedence over `defaults.icons.next`. See [Structural Icons](structural-icons.md).         |

Each option resolves as `local input > defaults.calendarRange.<option> > built-in default`. See [DI defaults](di-defaults.md).

## Accessibility

- The day grid is a complete ARIA grid, structured as in `kui-calendar`: `role="grid"`, a weekday header row of `role="columnheader"` cells, and a `role="rowgroup"` of six week `role="row"`s holding seven `role="gridcell"`s, each wrapping one day `<button>`.
- `aria-selected` on the gridcells of the range endpoints (and any single committed day), `aria-current="date"` on today, `aria-disabled` on disabled dates.
- In the month and year views, a month or year with no day between `minDate` and `maxDate` has `aria-disabled` and does nothing when activated. It stays focusable, like a disabled day. `disabledDates` does not affect these views.
- Roving tabindex: one day cell is in the tab order at a time (the focused date); arrow keys, `Home`/`End`, `PageUp`/`PageDown` move focus without leaving the grid.
- Month/year changes are announced through an `aria-live="polite"` region.

### Keyboard

- `ArrowLeft` / `ArrowRight`: previous/next day
- `ArrowUp` / `ArrowDown`: previous/next week
- `Home` / `End`: start/end of the focused week
- `PageUp` / `PageDown`: previous/next month
- `Shift+PageUp` / `Shift+PageDown`: previous/next year
- `Enter` / `Space`: select the focused date

## Style Import

Import `@kikita-labs/ui/styles` (which includes `calendar.css`) once in your application styles. `kui-calendar-range` reuses the same `.kui-calendar*` class names and stylesheet as `kui-calendar` — the two share pixel-identical grid/day-cell/nav visuals, so there is no separate `calendar-range.css`.

## Known Gaps

- No built-in popover wrapper (a range equivalent of `input[kuiDatePicker]`) is implemented yet — `kui-calendar-range` is inline-only for now. Pairing two linked instances a month apart for a range popover is possible with `showPrevNav`/`showNextNav`, but is not a built-in composed pattern.
- Arbitrary multi-range selection (more than one start/end pair) is not implemented.
