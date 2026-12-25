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
