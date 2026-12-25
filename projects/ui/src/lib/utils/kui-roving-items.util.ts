/** An item of a composite widget with one tab stop. */
export interface KuiRovingItem {
  isDisabled(): boolean;
}

/** The item that holds the tab stop: the current one, else the first that is enabled. */
export function rovingTabStop<T extends KuiRovingItem>(
  items: readonly T[],
  isCurrent: (item: T) => boolean,
): T | undefined {
  const enabled = items.filter((item) => !item.isDisabled());

  return enabled.find(isCurrent) ?? enabled[0];
}

/** The next enabled item from `index` in `direction`, wrapping around; `undefined` without any. */
export function nextRovingItem<T extends KuiRovingItem>(
  items: readonly T[],
  index: number,
  direction: 1 | -1,
): T | undefined {
  const count = items.length;
  const start = index < 0 && direction === -1 ? 0 : index;

  for (let step = 1; step <= count; step++) {
    const item = items[(((start + direction * step) % count) + count) % count];
    if (!item.isDisabled()) return item;
  }

  return undefined;
}
