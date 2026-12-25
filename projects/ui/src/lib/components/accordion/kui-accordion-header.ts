import { Directive } from '@angular/core';

/**
 * Marker directive for custom trigger content of a `kui-accordion-item`, used instead of the `header`
 * text. It is rendered inside the trigger button, so keep it to text, icons and badges without
 * controls of their own.
 *
 * @example
 * ```html
 * <kui-accordion-item>
 *   <ng-template kuiAccordionHeader>Members <span kuiBadge>12</span></ng-template>
 *   Body content
 * </kui-accordion-item>
 * ```
 */
@Directive({ selector: 'ng-template[kuiAccordionHeader]' })
export class KuiAccordionHeader {}
