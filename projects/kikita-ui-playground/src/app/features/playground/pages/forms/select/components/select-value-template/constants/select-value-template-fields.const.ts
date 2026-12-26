import { SELECT_VALUE_TEMPLATE_PEOPLE } from './select-value-template-people.const';

const [ADA, , LONG_NAME] = SELECT_VALUE_TEMPLATE_PEOPLE;

/** One field per size, then a value longer than its field and a disabled field. */
export const SELECT_VALUE_TEMPLATE_FIELDS = [
  { size: 'xs', label: 'select.sizes.xs', initial: ADA, disabled: false },
  { size: 'sm', label: 'select.sizes.sm', initial: ADA, disabled: false },
  { size: 'md', label: 'select.sizes.md', initial: ADA, disabled: false },
  { size: 'lg', label: 'select.sizes.lg', initial: ADA, disabled: false },
  { size: 'md', label: 'select.fields.longValue', initial: LONG_NAME, disabled: false },
  { size: 'md', label: 'select.fields.disabled', initial: ADA, disabled: true },
] as const;
