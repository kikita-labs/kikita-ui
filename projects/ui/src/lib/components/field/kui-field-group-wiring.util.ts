import { DestroyRef, effect, ElementRef, inject, signal } from '@angular/core';

import { replaceKuiIdTokens } from '../../utils/kui-authored-attribute.util';
import type { KuiFieldControlRef } from '../../utils/kui-field-control-wiring.util';
import { KUI_FIELD } from './kui-field-host.token';

/**
 * Connects a control made of several elements, such as a segmented group, with its ancestor
 * `kui-field`: the host takes the id the label points at and gets the label as its name and the hint
 * and error as its description. A name written on the host wins. Outside a field nothing changes.
 *
 * The attributes are set from an effect, not a host binding, because a binding would remove an
 * `[attr.aria-labelledby]` of the consumer. Call it in an injection context.
 */
export function wireKuiFieldGroup(): void {
  const field = inject(KUI_FIELD, { optional: true, host: true });
  if (!field) return;

  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const id = signal<string | undefined>(host.id || undefined);
  const control: KuiFieldControlRef = { id };
  let label: string[] = [];
  let description: string[] = [];

  inject(DestroyRef).onDestroy(field.registerControl(control));

  effect(() => {
    if (field.labelledControl() === control && !host.id) host.id = field.controlId;

    const labelledBy = field.labelledBy();
    const nextLabel = labelledBy && !isNamed(host, label) ? [labelledBy] : [];
    if (label.length > 0 || nextLabel.length > 0) {
      replaceKuiIdTokens(host, 'aria-labelledby', label, nextLabel);
      label = nextLabel;
    }

    const nextDescription = field.describedBy()?.split(' ') ?? [];
    if (description.length > 0 || nextDescription.length > 0) {
      replaceKuiIdTokens(host, 'aria-describedby', description, nextDescription);
      description = nextDescription;
    }
  });
}

/** Whether the host has a name of its own, apart from the one set here. */
function isNamed(host: HTMLElement, own: readonly string[]): boolean {
  const labelledBy = host.getAttribute('aria-labelledby');

  return host.hasAttribute('aria-label') || (Boolean(labelledBy) && labelledBy !== own.join(' '));
}
