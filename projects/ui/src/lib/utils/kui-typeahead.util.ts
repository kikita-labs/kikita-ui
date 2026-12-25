/** How long a pause may be before the next letter starts a new search. */
const KUI_TYPEAHEAD_RESET = 500;

/**
 * @internal Finds the item whose text starts with the letters typed in a list or a menu. Pressing one
 * letter again moves on to the next item that starts with it.
 */
export class KuiTypeahead {
  private text = '';
  private lastTime = Number.NEGATIVE_INFINITY;

  /** The item to focus for a key press, or `undefined` when the key is not a letter or nothing fits. */
  match(event: KeyboardEvent, items: readonly HTMLElement[]): HTMLElement | undefined {
    const { key, timeStamp } = event;
    if (key.length !== 1 || key === ' ' || event.ctrlKey || event.metaKey || event.altKey) {
      return undefined;
    }

    if (timeStamp - this.lastTime > KUI_TYPEAHEAD_RESET) this.text = '';
    this.lastTime = timeStamp;
    this.text += key.toLocaleLowerCase();

    const repeated = [...this.text].every((letter) => letter === this.text[0]);
    const query = repeated ? this.text[0] : this.text;
    const current = items.findIndex((item) => item.contains(event.target as Node | null));
    // A longer text narrows the current match, a single letter leaves it.
    const start = Math.max(0, repeated ? current + 1 : current);

    return [...items.slice(start), ...items.slice(0, start)].find((item) =>
      item.textContent?.trim().toLocaleLowerCase().startsWith(query),
    );
  }
}
