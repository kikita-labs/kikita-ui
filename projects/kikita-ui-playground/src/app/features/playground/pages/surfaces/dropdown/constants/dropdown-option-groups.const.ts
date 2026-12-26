import { DROPDOWN_OPTIONS } from './dropdown-options.const';

/** The default options split into two labelled groups. */
export const DROPDOWN_OPTION_GROUPS = [
  { label: 'dropdown.groups.edit', options: DROPDOWN_OPTIONS.slice(0, 2) },
  { label: 'dropdown.groups.remove', options: DROPDOWN_OPTIONS.slice(2) },
] as const;
