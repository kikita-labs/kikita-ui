import type { ComponentRef, OnDestroy, Signal, WritableSignal } from '@angular/core';
import {
  afterNextRender,
  booleanAttribute,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  untracked,
  ViewContainerRef,
} from '@angular/core';
import type {
  FormValueControl,
  ValidationError,
  WithOptionalFieldTree,
} from '@angular/forms/signals';
import { transformedValue } from '@angular/forms/signals';

import { startOfDay, startOfMonth } from '../../foundation/date/kui-calendar-date.util';
import { sameNullableDate } from '../../foundation/date/kui-date-equality.util';
import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import { KuiI18n } from '../../i18n/kui-i18n';
import { formatKuiDate, parseKuiDate, parseKuiDatePattern } from '../../i18n/kui-intl.util';
import type { KuiDatePickerMessages } from '../../i18n/kui-messages.interface';
import { KuiDefaults } from '../../providers/kui-defaults';
import { KuiClock } from '../../utils/kui-clock';
import { createKuiFieldWiring } from '../../utils/kui-field-control-wiring.util';
import { optionalBooleanAttribute } from '../../utils/kui-input-transform.util';
import type { KuiCalendar } from '../calendar/kui-calendar';
import { KUI_FIELD } from '../field/kui-field-host.token';
import { KuiDatePickerInputAffix } from './kui-date-picker-input-affix';

/**
 * Converts a native text input into a Kikita UI date picker trigger. Text is parsed/
 * formatted with the layout of the locale (or the `format` input); pair it with `kui-calendar` inside a sibling `kui-dropdown`
 * for the popover grid.
 *
 * When a `kui-calendar` is found as a sibling inside the same `kui-field` (via
 * `KuiField.getCalendar()`), the directive auto-wires it: its own `value`, `viewDate`,
 * `minDate`, and `maxDate` are pushed into the calendar, and the calendar's `value`/`viewDate`
 * changes (a day click, a month/year drill) are pulled back — no manual `[value]`/`(valueChange)`,
 * `[(viewDate)]`, `[minDate]`, or `[maxDate]` binding is required on the calendar for this to
 * work. This is purely additive: a calendar that still binds these manually (e.g. to the same
 * signals as the input) keeps working exactly as before, since the auto-wire effects only write
 * when the calendar's value actually differs from the directive's, converging to the same state
 * either way without looping.
 *
 * @example
 * ```html
 * <kui-field label="Meeting date">
 *   <input kuiDatePicker [(value)]="date" />
 *   <kui-dropdown panelRole="dialog" panelWidth="auto" maxHeight="420px">
 *     <kui-calendar flat showFooter />
 *   </kui-dropdown>
 * </kui-field>
 * ```
 */
@Directive({
  selector: 'input[kuiDatePicker]',
  host: {
    class: 'kui-input',
    role: 'combobox',
    autocomplete: 'off',
    'aria-haspopup': 'dialog',
    '[attr.id]': 'hostId()',
    '[attr.aria-expanded]': 'dropdownOpen()',
    '[attr.aria-controls]': 'dropdownPanelId()',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-required]': 'ariaRequired()',
    '[attr.aria-invalid]': 'effectiveInvalid() ? "true" : null',
    '[attr.data-kui-invalid]': 'effectiveInvalid() ? "" : null',
    '[attr.placeholder]': 'effectivePlaceholder()',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.readonly]': 'readonly() ? "" : null',
    '[attr.data-has-clear]': 'showClear() ? "" : null',
    '(pointerdown)': 'handlePointerdown()',
    '(click)': 'handleClick($event)',
    '(input)': 'handleInput($event)',
    '(keydown)': 'handleKeydown($event)',
  },
})
/** Adds a calendar-backed date picker behavior to a native input. */
export class KuiDatePicker implements OnDestroy, FormValueControl<Date | null> {
  /**
   * Selected date. Bound by `[formField]` or `[(value)]`. Auto-wired into a sibling
   * `kui-calendar` inside the same `kui-field` (see the class doc); manual `[(value)]` binding
   * on the calendar is optional, not required.
   */
  readonly value = model<Date | null>(null);
  private readonly clock = inject(KuiClock);

  /**
   * First-of-month date a bound `kui-calendar` should display. Defaults to the first day of the
   * current month. Auto-wired (both ways) into a sibling `kui-calendar` inside the same
   * `kui-field`, keeping the popover's displayed month in sync as the user types a valid date or
   * navigates the calendar -- manual `[(viewDate)]` binding on the calendar is optional, not
   * required.
   */
  readonly viewDate = model<Date>(startOfMonth(this.clock.initialNow()));

  /** Whether the control is disabled. Set by `[formField]` or `[disabled]` directly. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Whether the control is readonly. Set by `[formField]` or `[readonly]` directly. Readonly inputs do not open the popover. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Whether the control has validation errors. Set by `[formField]`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Current validation errors. Set by `[formField]`. */
  readonly errors = input<readonly WithOptionalFieldTree<ValidationError>[]>([]);
  /** Whether the control has been touched. Set by `[formField]`. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Emitted when the popover closes; marks the control as touched in the form system. */
  readonly touch = output<void>();
  /** Explicit id override. If omitted inside `kui-field`, the field id is used. */
  readonly id = input<string | undefined>();

  /** Earliest selectable date (inclusive). Typing/selecting an earlier date is invalid. */
  readonly minDate = input<Date | undefined>(undefined);
  /** Latest selectable date (inclusive). Typing/selecting a later date is invalid. */
  readonly maxDate = input<Date | undefined>(undefined);
  /**
   * Placeholder text shown when the field is empty. Defaults to the day, month and year tokens of
   * the `datePicker` messages arranged in the order and separators of the locale.
   */
  readonly placeholder = input<string | undefined>(undefined);
  /**
   * Layout of the typed date: `'locale'` follows the locale (for example `10/03/2026` in `en-US`,
   * `03.10.2026` in `ru-RU`), or a pattern of `d`/`dd`, `M`/`MM` and `yyyy` tokens such as
   * `dd.MM.yyyy`. Defaults to `defaults.datePicker.format`, then `'locale'`.
   */
  readonly format = input<string | undefined>(undefined);
  /** Per-instance text overrides; they win over the scoped and root messages. */
  readonly messages = input<Partial<KuiDatePickerMessages> | undefined>(undefined);
  /** Shows a clear button when the picker has a value. */
  readonly clearable = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBooleanAttribute,
  });

  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly vcr = inject(ViewContainerRef);
  private readonly field = inject(KUI_FIELD, { optional: true });
  private readonly fieldDefaults = inject(KuiDefaults).get('field');
  private readonly datePickerDefaults = inject(KuiDefaults).get('datePicker');
  private readonly i18n = inject(KuiI18n);
  protected readonly t = injectKuiMessages('datePicker', () => this.messages());

  private readonly layout = computed(
    () =>
      parseKuiDatePattern(this.format() ?? this.datePickerDefaults()?.format ?? 'locale') ??
      this.i18n.datePattern(this.i18n.locale()),
  );

  protected readonly effectivePlaceholder = computed(() => {
    const own = this.placeholder();
    if (own !== undefined) return own;

    const t = this.t();
    const tokens = { day: t.dayPlaceholder, month: t.monthPlaceholder, year: t.yearPlaceholder };

    return this.layout()
      .parts.map((part) => (part.type === 'literal' ? part.value : tokens[part.type]))
      .join('');
  });

  private readonly affixRef: ComponentRef<KuiDatePickerInputAffix>;
  private wasOpen = false;
  private pointerStartedOnInput = false;
  /**
   * The typed text, kept in step with `value`. Empty text sets `null`; unreadable text keeps the
   * last date and reports a `kuiDate` parse error to the form, so the form is not valid while the
   * field shows something else than its value.
   */
  private readonly rawText = transformedValue<Date | null, string>(this.value, {
    parse: (text) => {
      if (!text.trim()) return { value: null };
      const parsed = parseKuiDate(text, this.layout());

      return parsed ? { value: parsed } : { error: { kind: 'kuiDate' } };
    },
    format: (value) => (value ? formatKuiDate(value, this.layout()) : ''),
  });
  private readonly parseFailed = computed(() => this.rawText.parseErrors().length > 0);

  protected readonly dropdownOpen = computed(() => this.field?.getDropdown()?.isOpen() ?? false);
  protected readonly dropdownPanelId = computed(() =>
    this.dropdownOpen() ? (this.field?.getDropdown()?.getPanelId() ?? null) : null,
  );
  private readonly wiring = createKuiFieldWiring({
    field: this.field,
    id: this.id,
    invalid: this.invalid,
  });

  protected readonly hostId = this.wiring.hostId;
  protected readonly describedBy = this.wiring.describedBy;
  protected readonly ariaRequired = this.wiring.ariaRequired;
  protected readonly hasValue = computed(() => this.value() != null || this.rawText().length > 0);
  protected readonly effectiveClearable = computed(() => {
    const own = this.clearable();
    if (own !== undefined) return own;
    if (this.datePickerDefaults()?.clearable !== undefined)
      return this.datePickerDefaults()!.clearable!;
    if (this.fieldDefaults()?.clearable !== undefined) return this.fieldDefaults()!.clearable!;
    return true;
  });
  protected readonly showClear = computed(
    () => this.effectiveClearable() && this.hasValue() && !this.disabled() && !this.readonly(),
  );

  private readonly outOfRange = computed(() => {
    const value = this.value();
    if (!value) return false;
    const min = this.minDate();
    const max = this.maxDate();
    const valueDay = startOfDay(value).getTime();
    if (min && valueDay < startOfDay(min).getTime()) return true;
    if (max && valueDay > startOfDay(max).getTime()) return true;
    return this.field?.getCalendar()?.isDateDisabled(value) ?? false;
  });

  /**
   * The field-derived invalid state (see `createKuiFieldWiring`), plus `parseFailed()` and
   * `outOfRange()`, which are internal to this control and always apply.
   */
  protected readonly effectiveInvalid = computed(
    () => this.wiring.invalid() || this.parseFailed() || this.outOfRange(),
  );

  constructor() {
    // The month this picker chose itself. While `viewDate` is still this very object, neither the
    // consumer nor the user has picked a month, so it may follow the value.
    let ownMonth = this.viewDate();

    // The server's month is shown first during hydration; follow the browser's once it is settled.
    afterNextRender(() => {
      const followsValue = this.viewDate() === ownMonth;
      this.clock.followBrowserDate(this.viewDate, startOfMonth);
      if (followsValue) ownMonth = this.viewDate();
    });

    this.affixRef = this.vcr.createComponent(KuiDatePickerInputAffix);

    effect(() => {
      this.affixRef.setInput('clearable', this.effectiveClearable());
      this.affixRef.setInput('hasValue', this.hasValue());
      this.affixRef.setInput('isOpen', this.dropdownOpen());
      this.affixRef.setInput('disabled', this.disabled());
      this.affixRef.setInput('readonly', this.readonly());
      this.affixRef.setInput('messages', this.messages());
    });

    effect(() => {
      const value = this.value();
      this.writeNativeValue(value ? formatKuiDate(value, this.layout()) : '');
    });

    effect(() => {
      const value = this.value();
      if (!value || untracked(this.viewDate) !== ownMonth) return;

      const month = startOfMonth(value);
      if (month.getTime() === ownMonth.getTime()) return;

      ownMonth = month;
      this.viewDate.set(month);
    });

    effect(() => {
      this.field?.setSelectDisabled(this.disabled() || this.readonly());
    });

    effect(() => {
      const dropdown = this.field?.getDropdown();
      if (!dropdown) return;
      const isOpen = dropdown.isOpen();

      if (this.wasOpen && !isOpen) {
        this.touch.emit();
      }

      this.wasOpen = isOpen;
    });

    // Auto-wire a paired `kui-calendar` found as a sibling inside the same `kui-field` (see
    // the class doc). Push effects mirror this directive's own `value`/`viewDate` into the
    // calendar; pull effects mirror the calendar's back. Each effect only *tracks* the one
    // signal it drives from (its own `this.value`/`this.viewDate` for push, the calendar's for
    // pull) and reads the other side with `untracked()` purely for the equality check -- reading
    // both sides as tracked dependencies would make the push effect re-fire whenever the
    // calendar changes (e.g. a day click) too, and since it would still see this directive's own
    // (stale, not-yet-updated) value as different from the calendar's fresh one, it would
    // immediately stomp the calendar's new value back down before the pull effect below ever got
    // to propagate it. Tracking only the driving side keeps the two effects from fighting, while
    // the equality check still lets a manual `[(value)]`/`[(viewDate)]` binding on the calendar
    // (e.g. bound to the same signal as the input) keep working -- the extra writes are no-ops
    // once both sides agree, and the pair converges without looping regardless of which side
    // changed first.
    effect(() => {
      const calendar = this.field?.getCalendar();
      if (!calendar) return;
      const value = this.value();
      if (!sameNullableDate(untracked(calendar.value), value)) {
        calendar.value.set(value);
      }
    });

    effect(() => {
      const calendar = this.field?.getCalendar();
      if (!calendar) return;
      const calendarValue = calendar.value();
      if (!sameNullableDate(calendarValue, untracked(this.value))) {
        this.value.set(calendarValue);
      }
    });

    effect(() => {
      const calendar = this.field?.getCalendar();
      if (!calendar) return;
      const viewDate = this.viewDate();
      if (untracked(calendar.viewDate).getTime() !== viewDate.getTime()) {
        calendar.viewDate.set(viewDate);
      }
    });

    effect(() => {
      const calendar = this.field?.getCalendar();
      if (!calendar) return;
      const calendarViewDate = calendar.viewDate();
      if (calendarViewDate.getTime() !== untracked(this.viewDate).getTime()) {
        this.viewDate.set(calendarViewDate);
      }
    });

    // `minDate`/`maxDate` flow one way, from this directive to the calendar. A bound that this
    // directive does not set is left to the calendar's own `[minDate]`/`[maxDate]`.
    this.pushBound(this.minDate, (calendar) => calendar.minDate);
    this.pushBound(this.maxDate, (calendar) => calendar.maxDate);

    this.affixRef.instance.cleared.subscribe(() => this.clear());
    this.affixRef.instance.toggled.subscribe(() => this.toggleDropdown());
  }

  private pushBound(
    own: Signal<Date | undefined>,
    target: (calendar: KuiCalendar) => WritableSignal<Date | undefined>,
  ): void {
    let pushed = false;

    effect(() => {
      const calendar = this.field?.getCalendar();
      const bound = own();
      if (!calendar || (!bound && !pushed)) return;
      pushed = !!bound;

      const targetBound = target(calendar);
      if (untracked(targetBound)?.getTime() !== bound?.getTime()) targetBound.set(bound);
    });
  }

  protected handleClick(event: MouseEvent): void {
    event.stopPropagation();
    if (this.disabled() || this.readonly()) return;
    if (!this.pointerStartedOnInput) return;
    this.pointerStartedOnInput = false;
    this.toggleDropdown();
  }

  protected handlePointerdown(): void {
    this.pointerStartedOnInput = true;
  }

  protected handleInput(event: Event): void {
    if (this.disabled() || this.readonly()) return;

    const text = (event.target as HTMLInputElement).value;
    this.rawText.set(text);

    const value = this.value();
    if (value && !this.parseFailed()) this.viewDate.set(startOfMonth(value));

    this.openDropdown();
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.disabled() || this.readonly()) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (this.dropdownOpen()) {
          this.focusCalendarGrid();
        } else {
          this.openDropdown();
        }
        break;
      case 'Enter':
        event.preventDefault();
        this.dropdownOpen() ? this.field?.getDropdown()?.close() : this.openDropdown();
        break;
      case 'Escape':
        this.field?.getDropdown()?.close();
        break;
      case 'Tab':
        this.field?.getDropdown()?.close();
        break;
    }
  }

  private clear(): void {
    if (this.disabled() || this.readonly()) return;
    this.rawText.set('');
    this.writeNativeValue('');
    this.field?.getDropdown()?.close();
    this.el.nativeElement.focus();
  }

  private toggleDropdown(): void {
    if (this.disabled() || this.readonly()) return;
    this.el.nativeElement.focus();
    this.field?.getDropdown()?.toggle();
  }

  protected openDropdown(): void {
    if (this.disabled() || this.readonly()) return;
    this.field?.getDropdown()?.open();
  }

  /**
   * Moves DOM focus from the text input into the open `kui-calendar`'s day grid (its roving
   * `tabindex="0"` cell), so a second ArrowDown starts grid navigation instead of doing nothing
   * -- ArrowLeft/Right already move the text caret while focus stays on the input, which is
   * correct, but ArrowDown has no caret meaning and should hand off to the calendar.
   */
  private focusCalendarGrid(): void {
    this.field
      ?.getDropdown()
      ?.getPanel()
      ?.querySelector<HTMLButtonElement>('.kui-calendar-day[tabindex="0"]')
      ?.focus();
  }

  private writeNativeValue(value: string): void {
    if (this.el.nativeElement.value !== value) {
      this.el.nativeElement.value = value;
    }
  }

  ngOnDestroy(): void {
    this.field?.setSelectDisabled(false);
    this.affixRef.destroy();
  }
}
