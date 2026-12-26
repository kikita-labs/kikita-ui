import type { Signal, TemplateRef } from '@angular/core';
import {
  Component,
  computed,
  contentChild,
  contentChildren,
  effect,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { FormField } from '@angular/forms/signals';

import { KuiDefaults } from '../../providers/kui-defaults';
import { injectKuiRootSizeDefault } from '../../providers/kui-defaults.util';
import type { KuiSize } from '../../types';
import type { KuiFieldControlRef } from '../../utils/kui-field-control-wiring.util';
import { optionalBooleanAttribute } from '../../utils/kui-input-transform.util';
import type { KuiCalendar } from '../calendar/kui-calendar';
import type { KuiDropdown } from '../dropdown/kui-dropdown';
import type { KuiTimePickerPanel } from '../time-picker/kui-time-picker-panel';
import { KuiFieldAction, KuiFieldAffix, KuiFieldAffixIcon } from './kui-field-affix';
import type { KuiFieldHost, KuiFieldPart } from './kui-field-host.token';
import {
  KUI_FIELD,
  KUI_FIELD_CALENDAR,
  KUI_FIELD_CONTROL,
  KUI_FIELD_DROPDOWN,
  KUI_FIELD_TIME_PICKER_PANEL,
} from './kui-field-host.token';
import { KuiFieldIdGenerator } from './kui-field-id-generator';
import { KuiError, KuiHint, KuiLabel } from './kui-field-markers';
import { focusInputGroupControl } from './kui-input-group.util';
import type { KuiOptionContext } from './kui-option-context.token';
import { KUI_OPTION_CONTEXT } from './kui-option-context.token';

/** Code of the Angular error NG0950, a required input that is read before it is bound. */
const REQUIRED_INPUT_NOT_SET = -950;

/** Wraps a form control with Kikita UI label, hint, error, and required state semantics. */
@Component({
  selector: 'kui-field',
  templateUrl: './kui-field.html',
  providers: [
    { provide: KUI_OPTION_CONTEXT, useExisting: KuiField },
    { provide: KUI_FIELD, useExisting: KuiField },
  ],
  host: {
    class: 'kui-field',
    '[attr.data-kui-size]': 'effectiveSize()',
    '[attr.data-kui-invalid]': 'invalid() ? "" : null',
    '[attr.data-dropdown-open]': 'dropdownOpen() ? "" : null',
    '(click)': 'handleClick($event)',
    '(keydown)': 'handleKeydown($event)',
  },
})
export class KuiField implements KuiOptionContext, KuiFieldHost {
  private readonly idGenerator = inject(KuiFieldIdGenerator);

  /** Field size, adjusting control slot height and spacing. Defaults to md. */
  readonly size = input<KuiSize | undefined>();

  /** Visible field label. */
  readonly label = input<string | undefined>();

  /** Optional hint text rendered below the control. */
  readonly hint = input<string | undefined>();

  /** Optional error text rendered below the control and announced through ARIA. */
  readonly error = input<string | undefined>();

  /** Hides rendered error messages while keeping invalid state. */
  readonly hideErrors = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBooleanAttribute,
  });

  /** Explicitly controls the required marker. Omit to inherit from a projected Angular Signal Forms field. */
  readonly required = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBooleanAttribute,
  });

  /** Stable id used by the first descendant control without its own id, for label association. */
  readonly controlId = this.idGenerator.nextControlId();

  /** Stable id for the label element of the `label` input. */
  readonly labelId = `${this.controlId}-label`;

  /** Stable id for hint text. */
  readonly hintId = `${this.controlId}-hint`;

  /** Stable id for error text. */
  readonly errorId = `${this.controlId}-error`;

  /**
   * Error text: the `error` input, then the first message of a projected Angular Signal Forms field,
   * then `defaults.field.errorMessage` for an error without a message.
   */
  readonly displayedError = computed(() => {
    if (this.effectiveHideErrors()) return undefined;

    const explicitError = this.error();
    if (explicitError) return explicitError;

    const formFieldState = this.signalFormFieldState();
    if (!formFieldState?.touched()) return undefined;

    const errors = formFieldState.errors();
    const message = errors.find((error) => error.message)?.message;
    if (message || errors.length === 0 || this.projectedError()) return message;

    return this.fieldDefaults()?.errorMessage?.(errors[0]);
  });

  /** Whether the field currently has an error. */
  readonly invalid = computed(
    () =>
      Boolean(this.error()) ||
      Boolean(this.projectedError()) ||
      Boolean(this.signalFormFieldState()?.touched() && this.signalFormFieldState()?.invalid()),
  );

  /** Whether the required marker should be visible. */
  readonly isRequired = computed(
    () => this.required() ?? this.signalFormFieldState()?.required() ?? false,
  );

  /**
   * Value controls bind to `aria-required`: `'true'` when the field is required, otherwise `null`.
   * Merges the explicit `required` input with the Signal Forms required state. Signal Forms already
   * writes the native `required` attribute on native controls; this adds the ARIA state for every
   * control kind and for fields marked required without a validator.
   */
  readonly ariaRequired = computed<'true' | null>(() => (this.isRequired() ? 'true' : null));

  /**
   * Whether a Signal Forms `[formField]` is projected into this field. Angular Signal Forms'
   * native-control interop auto-wires ANY directive on the bound host element that declares an
   * `invalid`/`disabled`/`required`/... input matching its `FIELD_STATE_KEY_TO_CONTROL_BINDING`
   * list, writing the field's raw (untouched-gated) state straight into it -- bypassing this
   * component's own touched gate on `invalid`/`displayedError` entirely. Every control directive
   * that projects into `kui-field` (`kuiInput`, `kuiTextarea`, ...) exposes an `[invalid]` input
   * for standalone use outside a field, and that exact name collides with the reserved binding.
   * Those directives check this flag to ignore their own (Signal-Forms-clobbered) `invalid` input
   * and trust only this component's gated `invalid()` whenever a Signal Forms field is present.
   */
  readonly hasSignalFormField = computed(() => Boolean(this.signalFormField()));

  /** Effective field size after local input and provider defaults are applied. */
  readonly effectiveSize = computed(
    () => this.size() ?? this.fieldDefaults()?.size ?? this.rootDefaultSize() ?? 'md',
  );

  /** Effective auto-error visibility after local input and provider defaults are applied. */
  readonly effectiveHideErrors = computed(
    () => this.hideErrors() ?? this.fieldDefaults()?.hideErrors ?? false,
  );

  /** Space-separated ids that describe the descendant control. */
  readonly describedBy = computed(() => {
    const ids: string[] = [];

    const projectedHintId = this.projectedHint()?.id;
    const projectedErrorId = this.projectedError()?.id;

    if (this.hint()) {
      ids.push(this.hintId);
    }

    if (projectedHintId) {
      ids.push(projectedHintId);
    }

    if (this.displayedError()) {
      ids.push(this.errorId);
    }

    if (projectedErrorId && !this.effectiveHideErrors()) {
      ids.push(projectedErrorId);
    }

    return ids.length > 0 ? ids.join(' ') : null;
  });

  /** Parts (dropdown, calendar, time picker panel) that registered themselves with this field. */
  private readonly registeredParts = signal<
    readonly { readonly part: KuiFieldPart<unknown>; readonly instance: unknown }[]
  >([]);

  /** @internal */
  readonly labelledControl = this.partSignal(KUI_FIELD_CONTROL);

  /** Id of the rendered label, for controls that are named by `aria-labelledby`. */
  readonly labelledBy = computed(() =>
    this.label() ? this.labelId : (this.projectedLabel()?.id ?? null),
  );

  /** Id the label points at. */
  protected readonly labelTarget = computed(() => this.labelledControl()?.id() ?? this.controlId);

  protected readonly dropdown = this.partSignal(KUI_FIELD_DROPDOWN);
  protected readonly dropdownOpen = computed(() => this.dropdown()?.isOpen() ?? false);
  protected readonly projectedLabel = contentChild(KuiLabel);

  /**
   * The `kui-calendar` registered with this field, if any -- registered so
   * `input[kuiDatePicker]` can auto-wire it via `getCalendar()` without the consumer manually
   * binding `[value]`/`(valueChange)` on the calendar.
   */
  protected readonly calendar = this.partSignal(KUI_FIELD_CALENDAR);

  /**
   * The `kui-time-picker-panel` registered with this field, if any -- registered so
   * `input[kuiTimePicker]` can auto-wire it via `getTimePickerPanel()` without the consumer
   * manually binding `[value]`/`(valueChange)`/`[format]`/`[minuteStep]`/`[secondStep]`/
   * `[showSeconds]` on the panel.
   */
  protected readonly timePickerPanel = this.partSignal(KUI_FIELD_TIME_PICKER_PANEL);

  private readonly projectedAffixes = contentChildren(KuiFieldAffix, {
    descendants: true,
  });
  private readonly projectedAffixIcons = contentChildren(KuiFieldAffixIcon, {
    descendants: true,
  });
  private readonly projectedFieldActions = contentChildren(KuiFieldAction, {
    descendants: true,
  });

  /**
   * Whether the control slot should render as `.kui-input-group` chrome (shared border, flex
   * layout) instead of letting a single `.kui-input` draw its own border. Detected from projected
   * `kuiFieldAffix` / `kuiFieldAffixIcon` / `kuiFieldAction` content so callers never hand-wire the
   * wrapper themselves.
   */
  protected readonly hasInputGroupChrome = computed(
    () =>
      this.projectedAffixes().length > 0 ||
      this.projectedAffixIcons().length > 0 ||
      this.projectedFieldActions().length > 0,
  );

  private readonly signalFormField = contentChild<FormField<unknown>>(FormField);

  /**
   * An effect of a projected part, such as `kuiRadioGroup`, runs before Angular binds the inputs of
   * the controls inside an `@for` or `@if`. A `[formField]` found that early has no state yet; the
   * failed read is tracked, so the state arrives with the binding.
   */
  private readonly signalFormFieldState = computed(() => {
    const formField = this.signalFormField();

    try {
      return formField?.state();
    } catch (error) {
      if ((error as { code?: number }).code === REQUIRED_INPUT_NOT_SET) return undefined;
      throw error;
    }
  });
  private readonly projectedHint = contentChild(KuiHint);
  private readonly projectedError = contentChild(KuiError);
  private readonly hostEl = inject(ElementRef<HTMLElement>);
  private readonly fieldDefaults = inject(KuiDefaults).get('field');
  private readonly rootDefaultSize = injectKuiRootSizeDefault();
  private readonly controlSlot = viewChild<ElementRef<HTMLElement>>('controlSlot');
  private readonly _selectCtx = signal<KuiOptionContext | null>(null);
  private readonly _selectDisabled = signal(false);
  private readonly _selectValueTemplate = signal<TemplateRef<unknown> | null>(null);

  /** @internal Custom selected-value template registered by `ng-template[kuiSelectValue]`. */
  readonly selectValueTemplate = this._selectValueTemplate.asReadonly();

  constructor() {
    effect(() => {
      const dropdown = this.dropdown();
      const control = this.controlSlot();
      if (dropdown && control) {
        dropdown.setAnchor(control.nativeElement, this.hostEl.nativeElement, () =>
          (this.hostEl.nativeElement as HTMLElement).querySelector<HTMLElement>(
            `[id="${this.labelTarget()}"]`,
          ),
        );
      }
    });

    effect(() => {
      this.projectedLabel()?.setFor(this.labelTarget());
    });
  }

  // KuiOptionContext delegates to the registered select directive.
  readonly isSelected = (value: unknown): Signal<boolean> | boolean =>
    this._selectCtx()?.isSelected(value) ?? false;

  readonly select = (value: unknown): void => this._selectCtx()?.select(value);

  readonly close = (): void => this.dropdown()?.close();

  readonly shouldCloseOnSelect = (): boolean => this._selectCtx()?.shouldCloseOnSelect?.() ?? true;

  /** @internal Whether the select of this field takes several values. */
  readonly multiple = (): boolean => this._selectCtx()?.multiple?.() ?? false;

  registerSelectContext(ctx: KuiOptionContext | null): void {
    this._selectCtx.set(ctx);
  }

  setSelectDisabled(disabled: boolean): void {
    this._selectDisabled.set(disabled);
  }

  /** @internal Registers a custom selected-value template for `input[kuiSelect]`. */
  setSelectValueTemplate(template: TemplateRef<unknown> | null): void {
    this._selectValueTemplate.set(template);
  }

  getDropdown(): KuiDropdown | undefined {
    return this.dropdown();
  }

  /** The `kui-calendar` registered with this field, if any. See {@link calendar}. */
  getCalendar(): KuiCalendar | undefined {
    return this.calendar();
  }

  /** The `kui-time-picker-panel` registered with this field, if any. See {@link timePickerPanel}. */
  getTimePickerPanel(): KuiTimePickerPanel | undefined {
    return this.timePickerPanel();
  }

  /** @internal Registers a control of this field. */
  registerControl(control: KuiFieldControlRef): () => void {
    return this.registerPart(KUI_FIELD_CONTROL, control);
  }

  /** @internal Registers a part of this field; the part unregisters through the returned function. */
  registerPart<T>(part: KuiFieldPart<T>, instance: T): () => void {
    const entry = { part: part as KuiFieldPart<unknown>, instance };

    this.registeredParts.update((parts) => [...parts, entry]);

    return () => this.registeredParts.update((parts) => parts.filter((item) => item !== entry));
  }

  /** @internal The first registered instance of a part, or `undefined`. */
  getPart<T>(part: KuiFieldPart<T>): T | undefined {
    return this.partSignal(part)();
  }

  private partSignal<T>(part: KuiFieldPart<T>): Signal<T | undefined> {
    return computed(
      () => this.registeredParts().find((item) => item.part === part)?.instance as T | undefined,
    );
  }

  protected handleClick(event: MouseEvent): void {
    const target = event.target as HTMLElement | null;
    const control = this.controlSlot()?.nativeElement;
    if (!target || !control?.contains(target)) return;

    // `.kui-input-group` chrome here comes from `[class.kui-input-group]` (see
    // `hasInputGroupChrome`), a property binding -- `KuiInputGroup`'s own
    // `.kui-input-group` selector only matches a *static* class string, so it never attaches to
    // this element. Re-implement its click-to-focus delegation here instead of relying on it,
    // otherwise clicking the group's padding (the gap between its 40px border and the shorter
    // native control) does nothing.
    if (this.hasInputGroupChrome()) {
      focusInputGroupControl(control, target);
    }

    if (!this._selectDisabled()) {
      this.dropdown()?.toggle();
    }
  }

  /**
   * Keyboard fallback for a manually-wired dropdown (a control without `kuiSelect`/`kuiCombobox`,
   * e.g. a plain `input[kuiInput]` with a sibling `kui-dropdown` inside `kui-field`). Those
   * directives already wire their own keydown handling; skip entirely when one is registered
   * (`_selectCtx`) to avoid double-handling the same key.
   */
  protected handleKeydown(event: KeyboardEvent): void {
    // A picker prevents the default of a key it handled; its press must not count twice.
    if (this._selectCtx() || this._selectDisabled() || event.defaultPrevented) return;
    const target = event.target as Node | null;
    const control = this.controlSlot()?.nativeElement;
    if (!target || !control?.contains(target)) return;

    const dropdown = this.dropdown();
    if (!dropdown) return;

    if (!dropdown.closesOnToggle()) {
      if (!['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) return;
      event.preventDefault();
      dropdown.open();
      this.focusOption(event.key === 'ArrowUp' ? 'last' : 'first');
      return;
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusOption('first');
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusOption('last');
        break;
      case 'Tab':
        dropdown.close();
        break;
    }
  }

  private focusOption(which: 'first' | 'last'): void {
    setTimeout(() => {
      const panel = this.dropdown()?.getPanel();
      const opts = panel?.querySelectorAll<HTMLElement>(
        '.kui-listbox-option:not(.kui-listbox-option--disabled)',
      );
      if (!opts?.length) return;
      (which === 'last' ? opts[opts.length - 1] : opts[0]).focus();
    }, 0);
  }
}
