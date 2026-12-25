import { DestroyRef, ElementRef, inject, Renderer2 } from '@angular/core';

/**
 * Swallows clicks on the host while `isBlocked` returns `true`.
 *
 * The listener runs in the capture phase: a `(click)` written in the consumer's template is
 * registered before the host listeners of a directive, so a bubbling listener would be too late to
 * stop it. Call it in an injection context.
 */
export function blockKuiClickWhile(isBlocked: () => boolean): void {
  const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  const unlisten = inject(Renderer2).listen(
    host,
    'click',
    (event: Event) => {
      if (!isBlocked()) return;

      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true },
  );

  inject(DestroyRef).onDestroy(unlisten);
}
