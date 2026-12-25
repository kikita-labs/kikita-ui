import { HostAttributeToken, inject } from '@angular/core';

/**
 * Reads an attribute written as plain text in the consumer's template, such as
 * `aria-describedby="help"`. A host binding of the same attribute would otherwise remove it, so a
 * directive that binds one keeps the written value through this. Call it in an injection context.
 */
export function injectKuiAuthoredAttribute(name: string): string | null {
  return inject(new HostAttributeToken(name), { optional: true });
}

/**
 * Replaces `previous` by `next` in an attribute that holds a list of ids and keeps the ids other
 * code put there. Removes the attribute when nothing is left.
 */
export function replaceKuiIdTokens(
  element: HTMLElement,
  attribute: string,
  previous: readonly string[],
  next: readonly string[],
): void {
  const others = (element.getAttribute(attribute) ?? '')
    .split(/\s+/)
    .filter((id) => id && !previous.includes(id) && !next.includes(id));
  const ids = [...others, ...next];

  if (ids.length > 0) element.setAttribute(attribute, ids.join(' '));
  else element.removeAttribute(attribute);
}
