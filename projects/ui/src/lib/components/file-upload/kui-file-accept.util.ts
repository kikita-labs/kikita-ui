/** The rules of the HTML `accept` attribute, one entry per rule, lower-cased. */
function acceptRules(accept: readonly string[]): readonly string[] {
  return accept
    .flatMap((entry) => entry.split(','))
    .map((entry) => entry.trim().toLowerCase())
    .filter(Boolean);
}

function matchesType(rule: string, type: string): boolean {
  if (rule === '*/*' || rule === '*') return true;

  return rule.endsWith('/*') ? type.startsWith(rule.slice(0, -1)) : rule === type;
}

/**
 * @internal
 * Whether a file passes `accept`, by the rules the browser's own file dialog uses: `.pdf` compares
 * the file name, `image/*` the kind of the MIME type and `image/png` the exact type.
 */
export function isFileAccepted(file: File, accept: readonly string[] | undefined): boolean {
  const rules = acceptRules(accept ?? []);
  if (rules.length === 0) return true;

  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();

  return rules.some((rule) =>
    rule.startsWith('.') ? name.endsWith(rule) : matchesType(rule, type),
  );
}

/**
 * @internal
 * Whether a dragged item can pass `accept`. The browser hides the file name until the drop, so an
 * item is only refused when its known type matches nothing and no rule names an extension.
 */
export function mayAcceptType(type: string, accept: readonly string[] | undefined): boolean {
  const rules = acceptRules(accept ?? []);

  return (
    rules.length === 0 ||
    !type ||
    rules.some((rule) => rule.startsWith('.') || matchesType(rule, type.toLowerCase()))
  );
}
