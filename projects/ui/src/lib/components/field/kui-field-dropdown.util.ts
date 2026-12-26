import type { Signal } from '@angular/core';
import { computed, DestroyRef, effect, ElementRef, inject } from '@angular/core';

import { KuiDefaults } from '../../providers/kui-defaults';
import type { KuiFieldHost } from './kui-field-host.token';
import { emitKuiFieldTouch } from './kui-field-touch.util';

/** Options of {@link createKuiFieldDropdown}. */
export interface KuiFieldDropdownOptions {
  /** The ancestor field, which holds the dropdown. */
  readonly field: KuiFieldHost | null;

  readonly disabled: Signal<boolean>;
  readonly readonly: Signal<boolean>;

  /** The `clearable` input of the control. */
  readonly clearable: Signal<boolean | undefined>;

  /** The `clearable` option of the control's own defaults key. */
  readonly keyClearable: () => boolean | undefined;

  /** Whether the control is clearable when nothing says otherwise. */
  readonly clearableFallback: boolean;

  /** Whether there is something to clear. */
  readonly hasValue: () => boolean;

  /** Reports the control as touched. */
  readonly touch: () => void;
}

/** What an input with a dropdown shares with the others of its kind. */
export interface KuiFieldDropdown {
  /** Whether the dropdown is open. */
  readonly isOpen: Signal<boolean>;

  /** Whether the dropdown is open and not on its way out, so that the next press closes it. */
  readonly closesOnToggle: Signal<boolean>;

  /** Id of the open panel, or `null` while it is closed. */
  readonly panelId: Signal<string | null>;

  /** `clearable` after the control's own defaults, those of the field and the built-in value. */
  readonly clearable: Signal<boolean>;

  /** Whether the clear button is shown. */
  readonly showClear: Signal<boolean>;

  /** Whether the control takes no input: it is disabled or readonly. */
  readonly locked: () => boolean;

  /** Remembers that a press started on the input itself. */
  readonly onPointerdown: () => void;

  /** Toggles the dropdown for a click whose press started on the input, not one from a label. */
  readonly onClick: (event: MouseEvent) => void;

  /** Opens the dropdown unless the control is locked. */
  readonly open: () => void;

  /** Closes the dropdown. */
  readonly close: () => void;

  /** Focuses the input and toggles the dropdown unless the control is locked. */
  readonly toggle: () => void;

  /** Focuses the first or last enabled option of the open panel. */
  readonly focusOption: (which: 'first' | 'last') => void;

  /** Focuses the first element of the panel that matches. */
  readonly focusInPanel: (selector: string) => void;
}

/**
 * The dropdown side of Select, Combobox, Date Picker and Time Picker: open state, clear button, the
 * handlers of the input, touch reporting and the disabled state of the field's dropdown. Call it in
 * the injection context of the control.
 */
export function createKuiFieldDropdown(options: KuiFieldDropdownOptions): KuiFieldDropdown {
  const { field, disabled, readonly } = options;
  const input = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;
  const fieldDefaults = inject(KuiDefaults).get('field');
  const locked = (): boolean => disabled() || readonly();
  let pressStartedOnInput = false;

  effect(() => field?.setSelectDisabled(locked()));
  inject(DestroyRef).onDestroy(() => field?.setSelectDisabled(false));
  emitKuiFieldTouch({ field, touch: options.touch });

  const isOpen = computed(() => field?.getDropdown()?.isOpen() ?? false);
  const clearable = computed(
    () =>
      options.clearable() ??
      options.keyClearable() ??
      fieldDefaults()?.clearable ??
      options.clearableFallback,
  );

  const toggle = (): void => {
    if (locked()) return;
    input.focus();
    field?.getDropdown()?.toggle();
  };

  return {
    isOpen,
    closesOnToggle: computed(() => field?.getDropdown()?.closesOnToggle() ?? false),
    panelId: computed(() => (isOpen() ? (field?.getDropdown()?.getPanelId() ?? null) : null)),
    clearable,
    showClear: computed(() => clearable() && options.hasValue() && !locked()),
    locked,
    onPointerdown: () => {
      pressStartedOnInput = true;
    },
    onClick: (event) => {
      event.stopPropagation();
      if (locked() || !pressStartedOnInput) return;
      pressStartedOnInput = false;
      toggle();
    },
    open: () => {
      if (!locked()) field?.getDropdown()?.open();
    },
    close: () => field?.getDropdown()?.close(),
    toggle,
    focusOption: (which) => {
      const found = field
        ?.getDropdown()
        ?.getPanel()
        ?.querySelectorAll<HTMLElement>('.kui-listbox-option:not(.kui-listbox-option--disabled)');
      if (found?.length) found[which === 'last' ? found.length - 1 : 0].focus();
    },
    focusInPanel: (selector) =>
      field?.getDropdown()?.getPanel()?.querySelector<HTMLElement>(selector)?.focus(),
  };
}
