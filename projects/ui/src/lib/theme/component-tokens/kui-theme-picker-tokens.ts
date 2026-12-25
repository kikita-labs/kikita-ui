import type { KuiCssVariableMap } from '../kui-theme-tokens.interface';

/** Field action, colour input and select tokens. */
export function createPickerTokens(): KuiCssVariableMap {
  return {
    '--kui-field-action-size': '24px',
    '--kui-field-action-icon-size': '14px',
    '--kui-color-input-swatch-size-xs': '16px',
    '--kui-color-input-swatch-size': '20px',
    '--kui-color-input-swatch-size-lg': '24px',
    '--kui-color-input-swatch-border-width': '1px',
    '--kui-color-input-checker-size': '8px',
    '--kui-color-input-picker-width': '260px',
    '--kui-color-input-picker-height': '160px',
    '--kui-color-input-preview-swatch-size': '48px',
    '--kui-color-input-thumb-size': '16px',
    '--kui-color-input-hue-track-height': '12px',
    /** @deprecated No component reads it. Use `--kui-dropdown-bg`. Removed in 3.0. */
    '--kui-select-dropdown-bg': 'var(--kui-color-surface-elevated)',
    /** @deprecated No component reads it. Use `--kui-listbox-option-bg-selected`. Removed in 3.0. */
    '--kui-select-option-selected-bg': 'var(--kui-color-primary-soft-bg)',
    /** @deprecated No component reads it. Use `--kui-listbox-option-color-selected`. Removed in 3.0. */
    '--kui-select-option-selected-fg': 'var(--kui-color-primary-soft-text)',
    '--kui-select-affordance-size': '20px',
    '--kui-field-clear-icon-size': '12px',
    '--kui-select-suffix-inline-end': '10px',
    '--kui-select-chip-layer-inline-end': '64px',
  };
}
