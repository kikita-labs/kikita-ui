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
import { syncKuiModels } from '../../utils/kui-sync-model.util';
import type { KuiCalendar } from '../calendar/kui-calendar';
import { createKuiFieldDropdown } from '../field/kui-field-dropdown.util';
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
  /** Emitted when the popover closes or focus leaves the control; marks the control as touched in the form system. */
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

  private readonly dropdown = createKuiFieldDropdown({
    field: this.field,
    disabled: this.disabled,
    readonly: this.readonly,
    clearable: this.clearable,
    keyClearable: () => this.datePickerDefaults()?.clearable,
    clearableFallback: true,
    hasValue: () => this.hasValue(),
    touch: () => this.touch.emit(),
  });

  protected readonly dropdownOpen = this.dropdown.isOpen;
  protected readonly dropdownPanelId = this.dropdown.panelId;
  protected readonly effectiveClearable = this.dropdown.clearable;
  protected readonly showClear = this.dropdown.showClear;
  protected readonly handleClick = this.dropdown.onClick;
  protected readonly handlePointerdown = this.dropdown.onPointerdown;
  private readonly wiring = createKuiFieldWiring({
    field: this.field,
    id: this.id,
    invalid: this.invalid,
  });

  protected readonly hostId = this.wiring.hostId;
  protected readonly describedBy = this.wiring.describedBy;
  protected readonly ariaRequired = this.wiring.ariaRequired;
  protected readonly hasValue = computed(() => this.value() != null || this.rawText().length > 0);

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
      // Text typed since the value changed is newer than the value and must stay.
      if (untracked(this.parseFailed)) return;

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

    // Auto-wire a paired `kui-calendar` found as a sibling inside the same `kui-field` (see the class
    // doc). A manual `[(value)]`/`[(viewDate)]` binding on the calendar keeps working.
    syncKuiModels({
      own: this.value,
      part: () => this.field?.getCalendar()?.value,
      equal: sameNullableDate,
    });
    syncKuiModels({
      own: this.viewDate,
      part: () => this.field?.getCalendar()?.viewDate,
      equal: sameNullableDate,
    });

    // `minDate`/`maxDate` flow one way, from this directive to the calendar. A bound that this
    // directive does not set is left to the calendar's own `[minDate]`/`[maxDate]`.
    this.pushBound(this.minDate, (calendar) => calendar.minDate);
    this.pushBound(this.maxDate, (calendar) => calendar.maxDate);

    this.affixRef.instance.cleared.subscribe(() => this.clear());
    this.affixRef.instance.toggled.subscribe(() => this.dropdown.toggle());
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

  protected handleInput(event: Event): void {
    if (this.dropdown.locked()) return;

    const text = (event.target as HTMLInputElement).value;
    this.rawText.set(text);

    const value = this.value();
    if (value && !this.parseFailed()) this.viewDate.set(startOfMonth(value));

    this.dropdown.open();
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.dropdown.locked()) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (this.dropdownOpen()) {
          // ArrowDown has no caret meaning, so it hands over to the grid of the open calendar.
          this.dropdown.focusInPanel('.kui-calendar-day[tabindex="0"]');
        } else {
          this.dropdown.open();
        }
        break;
      case 'Enter':
        event.preventDefault();
        this.dropdownOpen() ? this.dropdown.close() : this.dropdown.open();
        break;
      case 'Escape':
        this.dropdown.close();
        break;
      case 'Tab':
        this.dropdown.close();
        break;
    }
  }

  private clear(): void {
    if (this.dropdown.locked()) return;
    this.rawText.set('');
    this.writeNativeValue('');
    this.dropdown.close();
    this.el.nativeElement.focus();
  }

  private writeNativeValue(value: string): void {
    if (this.el.nativeElement.value !== value) {
      this.el.nativeElement.value = value;
    }
  }

  ngOnDestroy(): void {
    this.affixRef.destroy();
  }
}
