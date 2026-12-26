import type { ComponentRef, OnDestroy, Signal } from '@angular/core';
import {
  booleanAttribute,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  model,
  output,
  ViewContainerRef,
} from '@angular/core';
import type {
  FormValueControl,
  ValidationError,
  WithOptionalFieldTree,
} from '@angular/forms/signals';

import type { KuiSelectMessages } from '../../i18n/kui-messages.interface';
import { KuiDefaults } from '../../providers/kui-defaults';
import { createKuiFieldWiring } from '../../utils/kui-field-control-wiring.util';
import { optionalBooleanAttribute } from '../../utils/kui-input-transform.util';
import { createKuiFieldDropdown } from '../field/kui-field-dropdown.util';
import { KUI_FIELD } from '../field/kui-field-host.token';
import type { KuiOptionContext } from '../field/kui-option-context.token';
import type { KuiSelectChipItem } from './kui-select-input-suffix';
import { KuiSelectInputSuffix } from './kui-select-input-suffix';

/** Multiple select value presentation mode. */
export type KuiSelectMultipleDisplay = 'chips' | 'text';

function optionalNumberAttribute(value: unknown): number | undefined {
  if (value == null || value === '') return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

@Directive({
  selector: 'input[kuiSelect]',
  host: {
    class: 'kui-input',
    readonly: 'readonly',
    role: 'combobox',
    'aria-haspopup': 'listbox',
    'aria-autocomplete': 'none',
    '[attr.id]': 'hostId()',
    '[attr.aria-expanded]': 'dropdownOpen()',
    '[attr.aria-controls]': 'dropdownPanelId()',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-required]': 'ariaRequired()',
    '[attr.aria-invalid]': 'effectiveInvalid() ? "true" : null',
    '[attr.placeholder]': 'effectivePlaceholder()',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.data-has-clear]': 'showClear() ? "" : null',
    '[attr.data-kui-multiple]': 'multiple() ? "" : null',
    '[attr.data-kui-has-chips]': 'showChipLayer() || showValueLayer() ? "" : null',
    '(pointerdown)': 'handlePointerdown()',
    '(click)': 'handleClick($event)',
    '(keydown)': 'handleKeydown($event)',
  },
})
/**
 * Converts a native `<input>` into a Kikita UI select control.
 *
 * Implements {@link FormValueControl} for Signal Forms integration via `[formField]`.
 * For standalone use, bind `[(value)]` directly.
 *
 * Must be placed inside `<kui-field>` with a sibling `<kui-dropdown>` to function.
 *
 * @example
 * ```html
 * <!-- Signal Forms -->
 * <kui-field label="Role">
 *   <input kuiSelect [formField]="myForm.role" [kuiLabelFn]="roleLabel" />
 *   <kui-dropdown>
 *     <div kuiOption value="engineer">Software Engineer</div>
 *   </kui-dropdown>
 * </kui-field>
 *
 * <!-- Standalone -->
 * <kui-field label="Role">
 *   <input kuiSelect [(value)]="role" />
 *   <kui-dropdown>
 *     <div kuiOption value="engineer">Software Engineer</div>
 *   </kui-dropdown>
 * </kui-field>
 * ```
 */
export class KuiSelect<T = unknown>
  implements OnDestroy, KuiOptionContext, FormValueControl<T | readonly T[] | null>
{
  /** Current selected value. In multiple mode this is an array. Bound by `[formField]` or `[(value)]`. */
  readonly value = model<T | readonly T[] | null>(null);

  /** Whether the control is disabled. Set by `[formField]` or `[disabled]` directly. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Whether the control is readonly. Set by `[formField]` or `[readonly]` directly. */
  readonly readonly = input(false, { transform: booleanAttribute });
  /** Whether the control has validation errors. Set by `[formField]`. */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** Current validation errors. Set by `[formField]`. */
  readonly errors = input<readonly WithOptionalFieldTree<ValidationError>[]>([]);
  /** Whether the control has been touched. Set by `[formField]`. */
  readonly touched = input(false, { transform: booleanAttribute });
  /** Emitted when the dropdown closes or focus leaves the control; marks the control as touched in the form system. */
  readonly touch = output<void>();
  /** Explicit id override. If omitted inside `kui-field`, the field id is used. */
  readonly id = input<string | undefined>();

  /** Enables multiple selected values. The control value becomes `readonly T[]`. */
  readonly multiple = input(false, { transform: booleanAttribute });
  /** Maximum number of selected chips rendered before collapsed `+N` overflow. */
  readonly maxVisibleChips = input<number | undefined, unknown>(undefined, {
    transform: optionalNumberAttribute,
  });
  /** Presentation used for multiple selected values. */
  readonly multipleDisplay = input<KuiSelectMultipleDisplay | undefined>();
  /** Formats the full selected value array when `multipleDisplay` is `text`. */
  readonly multipleTextFn = input<((items: readonly T[]) => string) | undefined>();

  /** Maps a selected value to its display string. Required when `T` is not a primitive. */
  readonly kuiLabelFn = input<((item: T) => string) | undefined>();
  /**
   * Tells whether an option value and a selected value are the same. Give one when the values are
   * objects that may be loaded separately, for example `(a, b) => a.id === b.id`. Defaults to `===`.
   */
  readonly compareWith = input<(option: T, selected: T) => boolean>((a, b) => a === b);

  /** Per-instance text overrides; they win over the scoped and root messages. */
  readonly messages = input<Partial<KuiSelectMessages> | undefined>();

  /** Placeholder text shown when no value is selected. */
  readonly placeholder = input('');
  /**
   * Shows a clear button when a value is selected.
   * Falls back to the `select` defaults, then the `field` defaults, when undefined.
   */
  readonly clearable = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBooleanAttribute,
  });

  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly vcr = inject(ViewContainerRef);
  private readonly field = inject(KUI_FIELD, { optional: true });
  private readonly selectDefaults = inject(KuiDefaults).get('select');

  private readonly dropdown = createKuiFieldDropdown({
    field: this.field,
    disabled: this.disabled,
    readonly: this.readonly,
    clearable: this.clearable,
    keyClearable: () => this.selectDefaults()?.clearable,
    clearableFallback: false,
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
  protected readonly effectiveInvalid = this.wiring.invalid;

  protected readonly selectedValues = computed<readonly T[]>(() => {
    const current = this.value();
    return Array.isArray(current) ? current : current == null ? [] : [current as T];
  });

  protected readonly hasValue = computed(() => this.selectedValues().length > 0);

  protected readonly effectivePlaceholder = computed(() =>
    this.multiple() && this.hasValue() ? '' : this.placeholder(),
  );

  protected readonly showChipLayer = computed(
    () => this.multiple() && this.effectiveMultipleDisplay() === 'chips' && this.hasValue(),
  );

  /** A single value drawn by `ng-template[kuiSelectValue]`; a value without text shows the placeholder. */
  protected readonly showValueLayer = computed(() => {
    const value = this.value();
    return (
      !this.multiple() &&
      this.hasValue() &&
      !!this.field?.selectValueTemplate() &&
      this.labelFor(value as T, this.kuiLabelFn()) !== ''
    );
  });

  protected readonly effectiveMultipleDisplay = computed(
    () => this.multipleDisplay() ?? this.selectDefaults()?.multipleDisplay ?? 'chips',
  );

  protected readonly effectiveMaxVisibleChips = computed(() => {
    const own = this.maxVisibleChips();
    if (own !== undefined) return own;
    const configured = this.selectDefaults()?.maxVisibleChips;
    if (configured !== undefined) return configured;
    return 3;
  });

  private readonly selectedChipItems = computed<readonly KuiSelectChipItem[]>(() => {
    const labelFn = this.kuiLabelFn();
    if (this.showValueLayer()) {
      const value = this.value() as T;
      return [{ value, label: this.labelFor(value, labelFn) }];
    }
    if (!this.showChipLayer()) return [];
    return this.selectedValues().map((item) => ({
      value: item,
      label: this.labelFor(item, labelFn),
    }));
  });

  readonly isSelected = (v: unknown): Signal<boolean> | boolean => {
    if (!this.multiple()) return this.isSame(v, this.value());
    return computed(() => {
      const current = this.value();
      return Array.isArray(current) ? current.some((item) => this.isSame(v, item)) : false;
    });
  };

  readonly select = (v: unknown): void => {
    if (!this.multiple()) {
      this.value.set(v as T);
      return;
    }

    const current = this.value();
    const values = Array.isArray(current) ? [...current] : [];
    const index = values.findIndex((item) => this.isSame(v, item));

    if (index >= 0) {
      values.splice(index, 1);
    } else {
      values.push(v as T);
    }

    this.value.set(values);
  };
  readonly shouldCloseOnSelect = (): boolean => !this.multiple();

  private _keyboardOpened = false;
  private _wasOpen = false;
  private readonly suffixRef: ComponentRef<KuiSelectInputSuffix>;

  constructor() {
    this.field?.registerSelectContext(this);

    this.suffixRef = this.vcr.createComponent(KuiSelectInputSuffix);

    effect(() => {
      this.suffixRef.setInput('messages', this.messages());
      this.suffixRef.setInput('clearable', this.effectiveClearable());
      this.suffixRef.setInput('hasValue', this.hasValue());
      this.suffixRef.setInput('isOpen', this.dropdownOpen());
      this.suffixRef.setInput('disabled', this.disabled());
      this.suffixRef.setInput('readonly', this.readonly());
      this.suffixRef.setInput('selectedItems', this.selectedChipItems());
      this.suffixRef.setInput('maxVisibleChips', this.effectiveMaxVisibleChips());
      this.suffixRef.setInput('single', this.showValueLayer());
      this.suffixRef.setInput('valueTemplate', this.field?.selectValueTemplate() ?? null);
    });

    effect(() => {
      const v = this.value();
      const labelFn = this.kuiLabelFn();
      if (Array.isArray(v)) {
        this.el.nativeElement.value =
          this.multipleTextFn()?.(v) ?? v.map((item) => this.labelFor(item, labelFn)).join(', ');
      } else {
        this.el.nativeElement.value = v != null ? this.labelFor(v as T, labelFn) : '';
      }
    });

    effect(() => {
      const dropdown = this.field?.getDropdown();
      if (!dropdown) return;
      const isOpen = dropdown.isOpen();

      if (this._wasOpen && !isOpen) {
        if (this._keyboardOpened && this.shouldRestoreFocus()) {
          this._keyboardOpened = false;
          this.el.nativeElement.focus();
        }
        this._keyboardOpened = false;
      }

      this._wasOpen = isOpen;
    });

    this.suffixRef.instance.cleared.subscribe(() => {
      this.clearValue();
    });

    this.suffixRef.instance.removed.subscribe((value) => {
      this.removeValue(value);
    });

    this.suffixRef.instance.toggled.subscribe(() => {
      this.dropdown.toggle();
    });
  }

  protected handleKeydown(e: KeyboardEvent): void {
    if (this.dropdown.locked()) return;
    const dropdown = this.field?.getDropdown();
    if (!dropdown) return;

    if (!dropdown.closesOnToggle()) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
        e.preventDefault();
        this._keyboardOpened = true;
        dropdown.open();
        setTimeout(() => this.dropdown.focusOption(e.key === 'ArrowUp' ? 'last' : 'first'));
      }
    } else {
      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          this.dropdown.focusOption('first');
          break;
        case 'ArrowUp':
          e.preventDefault();
          this.dropdown.focusOption('last');
          break;
        case 'Tab':
          dropdown.close();
          break;
      }
    }
  }

  private removeValue(value: unknown): void {
    if (this.dropdown.locked()) return;
    if (!this.multiple()) {
      this.value.set(null);
      return;
    }
    this.value.set(this.selectedValues().filter((item) => item !== value));
  }

  private clearValue(): void {
    if (this.dropdown.locked()) return;
    this.value.set(this.multiple() ? [] : null);
    this.dropdown.close();
    this.el.nativeElement.focus();
  }

  private shouldRestoreFocus(): boolean {
    const ownerDocument = this.el.nativeElement.ownerDocument;
    const panel = this.field?.getDropdown()?.getPanel();
    const active = ownerDocument.activeElement;

    return !active || active === ownerDocument.body || Boolean(panel?.contains(active));
  }

  /** An empty value is only ever the same as itself, so `compareWith` never receives one. */
  private isSame(option: unknown, selected: unknown): boolean {
    if (option == null || selected == null) return option === selected;
    return this.compareWith()(option as T, selected as T);
  }

  private labelFor(value: T, labelFn: ((item: T) => string) | undefined): string {
    return labelFn ? labelFn(value) : String(value);
  }

  ngOnDestroy(): void {
    this.field?.registerSelectContext(null);
  }
}
