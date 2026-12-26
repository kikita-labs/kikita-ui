import { DOCUMENT } from '@angular/common';
import { afterNextRender, ElementRef, inject, Injector } from '@angular/core';

/** Finds the control that takes over the focus of `lost`, a control of the same component. */
export type KuiFocusFallback = (lost: HTMLElement) => HTMLElement | null | undefined;

/**
 * Keeps the keyboard in a component whose focused control is disabled by its own action, such as
 * Next on the last page: the browser would drop the focus to the page, or leave it on a disabled link. Call it in an injection
 * context, and the returned function right after the change; it focuses the fallback only if the
 * focus is really lost.
 */
export function injectKuiKeepFocus(fallback: KuiFocusFallback): () => void {
  const document = inject(DOCUMENT);
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const injector = inject(Injector);

  return () => {
    const focused = document.activeElement as HTMLElement | null;
    if (!focused || focused === host || !host.contains(focused)) return;

    afterNextRender(
      () => {
        const active = document.activeElement;
        const lost =
          focused.matches(':disabled, a[aria-disabled="true"]') &&
          (active === focused || active === document.body);
        if (lost) fallback(focused)?.focus();
      },
      { injector },
    );
  };
}
