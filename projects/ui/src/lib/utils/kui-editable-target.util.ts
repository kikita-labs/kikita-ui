/** Elements whose own keyboard and text selection behavior a composite widget must not take over. */
const EDITABLE = /* @__PURE__ */ [
  'input:not([type="button"], [type="checkbox"], [type="image"], [type="reset"], [type="submit"])',
  'textarea',
  'select',
  '[contenteditable]:not([contenteditable="false"])',
].join(',');

/** Whether the event comes from an element that is edited with the pointer and the arrow keys. */
export function isKuiEditableTarget(event: Event): boolean {
  return event.target instanceof Element && event.target.closest(EDITABLE) !== null;
}
