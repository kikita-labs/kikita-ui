import { HostAttributeToken, inject } from '@angular/core';

/**
 * Reads an attribute written as plain text in the consumer's template, such as
 * `aria-describedby="help"`. A host binding of the same attribute would otherwise remove it, so a
 * directive that binds one keeps the written value through this. Call it in an injection context.
 */
export function injectKuiAuthoredAttribute(name: string): string | null {
  return inject(new HostAttributeToken(name), { optional: true });
}
