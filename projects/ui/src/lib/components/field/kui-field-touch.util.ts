import { afterNextRender, DestroyRef, effect, ElementRef, inject, untracked } from '@angular/core';

import type { KuiFieldHost } from './kui-field-host.token';

/** Options of {@link emitKuiFieldTouch}. */
export interface KuiFieldTouchOptions {
  readonly field: KuiFieldHost | null;
  /** Reports the control as touched. */
  readonly touch: () => void;
}

/**
 * Reports a control with a dropdown as touched: when its opened dropdown closes, and when focus
 * leaves the control while the dropdown is closed. The clear and chevron buttons beside the input
 * and the dropdown itself belong to the control, so moving there does not count. Call it in an
 * injection context.
 */
export function emitKuiFieldTouch({ field, touch }: KuiFieldTouchOptions): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const destroyRef = inject(DestroyRef);
  let wasOpen = false;

  effect(() => {
    const isOpen = field?.getDropdown()?.isOpen() ?? false;
    if (wasOpen && !isOpen) untracked(touch);
    wasOpen = isOpen;
  });

  afterNextRender(() => {
    const control = host.closest<HTMLElement>('.kui-field__control') ?? host;
    const onFocusout = (event: FocusEvent): void => {
      const dropdown = field?.getDropdown();
      const next = event.relatedTarget as Node | null;
      if (dropdown?.isOpen() || control.contains(next) || dropdown?.getPanel()?.contains(next)) {
        return;
      }
      touch();
    };

    control.addEventListener('focusout', onFocusout);
    destroyRef.onDestroy(() => control.removeEventListener('focusout', onFocusout));
  });
}
