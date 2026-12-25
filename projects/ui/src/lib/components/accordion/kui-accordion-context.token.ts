import type { Signal } from '@angular/core';
import { InjectionToken } from '@angular/core';

/** Shared context provided by KuiAccordion to item children. */
export interface KuiAccordionContext {
  readonly expandedItems: Signal<string[]>;
  /** Level of the headings around the triggers, or `undefined` for no headings. */
  readonly headingLevel: Signal<number | undefined>;
  toggle(id: string): void;
}

/** Injection token used by accordion items to access their parent accordion state. */
export const KUI_ACCORDION_CONTEXT = new InjectionToken<KuiAccordionContext>('KuiAccordionContext');
