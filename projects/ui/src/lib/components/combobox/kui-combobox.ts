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

import type { KuiComboboxMessages } from '../../i18n/kui-messages.interface';
import { KuiDefaults } from '../../providers/kui-defaults';
import { createKuiFieldWiring } from '../../utils/kui-field-control-wiring.util';
import { optionalBooleanAttribute } from '../../utils/kui-input-transform.util';
import { createKuiFieldDropdown } from '../field/kui-field-dropdown.util';
import { KUI_FIELD } from '../field/kui-field-host.token';
import type { KuiOptionContext } from '../field/kui-option-context.token';
import { KuiComboboxInputSuffix } from './kui-combobox-input-suffix';
import type { KuiComboboxMode } from './kui-combobox-mode.type';

/**
 * Converts a native text input into a searchable Kikita UI combobox trigger.
 *
 * Place it inside `kui-field` with a sibling `kui-dropdown`. Use `(search)` to load
 * remote options or filter local data, then render matching options with `kuiOption`.
 *
 * @example
 * ```html
 * <kui-field label="Assignee">
 *   <input kuiCombobox [(value)]="assignee" [(query)]="query" (search)="load($event)" />
 *   <kui-dropdown>
 *     @for (person of people(); track person.id) {
 *       <button kuiOption [value]="person">{{ person.name }}</button>
 *     }
 *   </kui-dropdown>
 * </kui-field>
 * ```
 */
@Directive({
  selector: 'input[kuiCombobox]',
  host: {
    class: 'kui-input',
    role: 'combobox',
    autocomplete: 'off',
    'aria-haspopup': 'listbox',
    '[attr.id]': 'hostId()',
    '[attr.aria-expanded]': 'dropdownOpen()',
    '[attr.aria-controls]': 'dropdownPanelId()',
    '[attr.aria-autocomplete]': 'mode() === "free" ? "both" : "list"',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-required]': 'ariaRequired()',
    '[attr.aria-invalid]': 'effectiveInvalid() ? "true" : null',
    '[attr.placeholder]': 'placeholder()',
    '[attr.disabled]': 'disabled() ? "" : null',
    '[attr.readonly]': 'readonly() ? "" : null',
    '[attr.data-has-clear]': 'showClear() ? "" : null',
    '(pointerdown)': 'handlePointerdown()',
    '(click)': 'handleClick($event)',
    '(input)': 'handleInput($event)',
    '(focusout)': 'handleFocusout($event)',
    '(keydown)': 'handleKeydown($event)',
  },
})
/** Adds searchable combobox behavior to a native input. */
export class KuiCombobox<T = unknown>
  implements OnDestroy, KuiOptionContext, FormValueControl<T | string | null>
{
  /** Current selected value. Bound by `[formField]` or `[(value)]`. */
  readonly value = model<T | string | null>(null);
  /** Current user search text. */
  readonly query = model('');
  /** Emitted whenever the user edits the search text. Use it for API requests. */
  readonly search = output<string>();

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

  /** Maps a selected value to display text. Required when `T` is not a primitive. */
  readonly kuiLabelFn = input<((item: T) => string) | undefined>();
  /**
   * Tells whether an option value and a selected value are the same. Give one when the values are
   * objects that may be loaded separately, for example `(a, b) => a.id === b.id`. Defaults to `===`.
   */
  readonly compareWith = input<(option: T, selected: T) => boolean>((a, b) => a === b);
  /** Per-instance text overrides; they win over the scoped and root messages. */
  readonly messages = input<Partial<KuiComboboxMessages> | undefined>();

  /** Placeholder text shown when no value is selected. */
  readonly placeholder = input('');
  /** Filtering behavior. `async` keeps filtering outside the directive. */
  readonly mode = input<KuiComboboxMode>('filter');
  /** Shows a clear button when the combobox has selected value or search text. */
  readonly clearable = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBooleanAttribute,
  });
  /**
   * Puts the previous value back when focus leaves the control after the text was edited and no
   * option was chosen. Text without a previous value is cleared; an emptied field stays empty.
   * Applies to the `filter` and `async` modes. Falls back to `defaults.combobox.restoreOnBlur`,
   * then `false`, which keeps the typed text and the `null` value.
   */
  readonly restoreOnBlur = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBooleanAttribute,
  });
  /** Shows a loading affordance in the field suffix. */
  readonly loading = input(false, { transform: booleanAttribute });

  private readonly el = inject<ElementRef<HTMLInputElement>>(ElementRef);
  private readonly vcr = inject(ViewContainerRef);
  private readonly field = inject(KUI_FIELD, { optional: true });
  private readonly comboboxDefaults = inject(KuiDefaults).get('combobox');
  private readonly suffixRef: ComponentRef<KuiComboboxInputSuffix>;
  /** The value the running edit replaced; `null` while the text is not being edited. */
  private edited: { readonly value: T | string | null } | null = null;

  private readonly dropdown = createKuiFieldDropdown({
    field: this.field,
    disabled: this.disabled,
    readonly: this.readonly,
    clearable: this.clearable,
    keyClearable: () => this.comboboxDefaults()?.clearable,
    clearableFallback: true,
    hasValue: () => this.hasValue(),
    touch: () => {
      // Before `touch`, so a form that reacts to it already sees the restored value.
      if (!this.holdsFocus()) this.settleEdit();
      this.touch.emit();
    },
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
  /** Whether the field shows any text; an empty string is a value without any. */
  protected readonly hasValue = computed(() => {
    const value = this.value();

    return (value != null && this.labelFor(value as T) !== '') || this.query().length > 0;
  });

  readonly isSelected = (value: unknown): Signal<boolean> | boolean =>
    this.isSame(value, this.value());

  readonly select = (value: unknown): void => {
    if (this.dropdown.locked()) return;
    this.edited = null;
    this.value.set(value as T);
    this.query.set('');
    this.writeNativeValue(this.labelFor(value as T));
  };

  readonly shouldCloseOnSelect = (): boolean => true;

  constructor() {
    this.field?.registerSelectContext(this);
    this.suffixRef = this.vcr.createComponent(KuiComboboxInputSuffix);

    effect(() => {
      this.suffixRef.setInput('messages', this.messages());
      this.suffixRef.setInput('clearable', this.effectiveClearable());
      this.suffixRef.setInput('hasValue', this.hasValue());
      this.suffixRef.setInput('isOpen', this.dropdownOpen());
      this.suffixRef.setInput('loading', this.loading());
      this.suffixRef.setInput('disabled', this.disabled());
      this.suffixRef.setInput('readonly', this.readonly());
    });

    effect(() => {
      const value = this.value();
      this.writeNativeValue(value == null ? this.query() : this.labelFor(value as T));
    });

    this.suffixRef.instance.cleared.subscribe(() => this.clear());
    this.suffixRef.instance.toggled.subscribe(() => this.dropdown.toggle());
  }

  protected handleInput(event: Event): void {
    if (this.dropdown.locked()) return;

    const nextQuery = (event.target as HTMLInputElement).value;
    this.query.set(nextQuery);
    this.search.emit(nextQuery);

    if (this.mode() === 'free') {
      this.value.set(nextQuery);
    } else {
      const previous = this.value();
      if (!this.edited || previous != null) this.edited = { value: previous };
      this.value.set(null);
    }

    this.dropdown.open();
  }

  /**
   * The dropdown closes with an animation and reports `touch` only after it, which is too late for
   * the button that took focus and submits the form. Focus that goes nowhere comes from a press
   * inside the panel, which the closing panel settles, or from a press on anything that takes no
   * focus, such as a button in Safari.
   */
  protected handleFocusout(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    const panel = this.field?.getDropdown()?.getPanel();
    const staysInControl = next
      ? this.controlElement().contains(next) || panel?.contains(next)
      : panel?.matches(':active');

    if (!staysInControl && !this.holdsFocus()) this.settleEdit();
  }

  protected handleKeydown(event: KeyboardEvent): void {
    if (this.dropdown.locked()) return;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.dropdown.open();
        setTimeout(() => this.dropdown.focusOption('first'));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.dropdown.open();
        setTimeout(() => this.dropdown.focusOption('last'));
        break;
      case 'Escape':
        this.dropdown.close();
        break;
      case 'Tab':
        this.dropdown.close();
        break;
    }
  }

  /** Ends an edit that chose no option. */
  private settleEdit(): void {
    const edited = this.edited;
    this.edited = null;

    if (!edited || !(this.restoreOnBlur() ?? this.comboboxDefaults()?.restoreOnBlur)) return;
    if (this.value() != null || this.el.nativeElement.value === '') return;

    const panel = this.field?.getDropdown()?.getPanel();
    if (panel) {
      // The cleared query brings all options back. A panel that grew on its way out would cover the
      // button being pressed, which then gets no click.
      panel.style.maxHeight = `${panel.offsetHeight}px`;
      panel.style.overflow = 'hidden';
      this.dropdown.close();
    }

    this.value.set(edited.value);
    this.query.set('');
    this.writeNativeValue(edited.value == null ? '' : this.labelFor(edited.value as T));
  }

  /** Also true while the browser window is in the background: the input keeps its place. */
  private holdsFocus(): boolean {
    return this.controlElement().contains(this.el.nativeElement.ownerDocument.activeElement);
  }

  private controlElement(): HTMLElement {
    const input = this.el.nativeElement;
    return input.closest<HTMLElement>('.kui-field__control') ?? input;
  }

  private clear(): void {
    if (this.dropdown.locked()) return;
    this.edited = null;
    this.value.set(null);
    this.query.set('');
    this.writeNativeValue('');
    this.search.emit('');
    this.dropdown.close();
    this.el.nativeElement.focus();
  }

  /** An empty value is only ever the same as itself, so `compareWith` never receives one. */
  private isSame(option: unknown, selected: unknown): boolean {
    if (option == null || selected == null) return option === selected;
    return this.compareWith()(option as T, selected as T);
  }

  private labelFor(value: T): string {
    return this.kuiLabelFn()?.(value) ?? String(value);
  }

  private writeNativeValue(value: string): void {
    if (this.el.nativeElement.value !== value) {
      this.el.nativeElement.value = value;
    }
  }

  ngOnDestroy(): void {
    this.field?.registerSelectContext(null);
    this.suffixRef.destroy();
  }
}
