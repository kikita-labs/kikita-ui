# Removals planned for 3.0

Everything below works in every 2.x release and is removed in 3.0. `ng update @kikita-labs/ui` to 2.2 or later
reports the names your workspace uses; run the report again with:

```bash
ng update @kikita-labs/ui --migrate-only --name report-deprecations
```

The tables mirror `projects/ui/schematics/ng-update/deprecations.json`, which the report reads. A new
deprecation adds a row to both; a test compares them.

## Exports

| Name                        | Use instead                                   |
| --------------------------- | --------------------------------------------- |
| `kuiProvideButtonOptions`   | `provideKuiDefaults({ button, iconButton })`  |
| `kuiProvideFieldOptions`    | `provideKuiDefaults({ field })`               |
| `kuiProvideSelectOptions`   | `provideKuiDefaults({ select })`              |
| `kuiProvideComboboxOptions` | `provideKuiDefaults({ combobox })`            |
| `kuiProvideTooltipOptions`  | `provideKuiDefaults({ tooltip })`             |
| `provideKuiToastOptions`    | `provideKuiDefaults({ toast })`               |
| `KuiButtonProviderOptions`  | `KuiButtonOptions` and `KuiIconButtonOptions` |
| `KuiButtonPrimitiveOptions` | `KuiButtonBaseOptions`                        |
| `KikitaUiDefaults`          | `KuiComponentDefaults`                        |
| `KuiFieldAffixIcon`         | `<kui-icon kuiFieldAffix>`                    |
| `KuiFieldAction`            | `kuiFieldAffix` on the button                 |

The `tooltip` option of `provideKikitaUi` is removed too; use `defaults.tooltip`.

## Template attributes and inputs

| Name                          | Use instead                   |
| ----------------------------- | ----------------------------- |
| `kuiFieldAffixIcon`           | `<kui-icon kuiFieldAffix>`    |
| `kuiFieldAction`              | `kuiFieldAffix` on the button |
| `selected` of `kui-tabs`      | `value`                       |
| `selected` of `kui-tree`      | `value`                       |
| `selected` of `kui-segmented` | `value`                       |

## CSS custom properties

| Name                              | Use instead                           |
| --------------------------------- | ------------------------------------- |
| `--kui-color-on-fill`             | `--kui-color-<role>-on-fill`          |
| `--kui-color-primary-focus-ring`  | `--kui-color-focus`                   |
| `--kui-chart-height-sm`           | the `size` input of the chart         |
| `--kui-chart-height-md`           | the `size` input of the chart         |
| `--kui-chart-height-lg`           | the `size` input of the chart         |
| `--kui-chart-donut-thickness`     | nothing: it never had an effect       |
| `--kui-chart-tooltip-bg`          | `--kui-tooltip-bg`                    |
| `--kui-chart-tooltip-text`        | `--kui-tooltip-fg`                    |
| `--kui-chart-tooltip-border`      | nothing: the tooltip has no border    |
| `--kui-chart-tooltip-radius`      | `--kui-tooltip-radius`                |
| `--kui-seg-item-shadow-active`    | nothing: it never had an effect       |
| `--kui-select-dropdown-bg`        | `--kui-dropdown-bg`                   |
| `--kui-select-option-selected-bg` | `--kui-listbox-option-bg-selected`    |
| `--kui-select-option-selected-fg` | `--kui-listbox-option-color-selected` |
| `--kui-skeleton-gap`              | a `gap` on your own layout            |

## Type changes

These need a change in code that compiles today, so they wait for the major version:

- `expandedItems` of `kui-accordion` and `checkedIds` and `expandedIds` of `kui-tree` become
  `readonly string[]` models. A signal bound to them has to be typed `readonly string[]`.
- `sortedData()`, `selectionChange` and `selectedChange` of `kuiTable` give `readonly T[]`.
