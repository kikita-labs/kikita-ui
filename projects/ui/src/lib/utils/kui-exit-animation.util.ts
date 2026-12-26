import type { Signal } from '@angular/core';
import { afterNextRender, effect, inject, Injector } from '@angular/core';

/** How long, in milliseconds, to wait where the browser cannot tell which animations run. */
const EXIT_LIMIT = 1000;

/** Options of {@link finishKuiExit}. */
export interface KuiExitOptions {
  readonly isClosing: Signal<boolean>;
  /** The element with the exit animation. Without one there is nothing to wait for. */
  readonly element: () => HTMLElement | null | undefined;
  /** Removes the surface. Runs at most once per closing. */
  readonly finish: () => void;
}

/**
 * Finishes the closing of a surface once its exit animation is over. An `animationend` listener alone
 * leaves the surface in the page forever when there is no animation: with `animation: none` in the
 * styles of the user or of a test. Call it in an injection context.
 */
export function finishKuiExit({ isClosing, element, finish }: KuiExitOptions): void {
  const injector = inject(Injector);

  effect((onCleanup) => {
    if (!isClosing()) return;

    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const end = (): void => {
      // Opening again removes the leaving element, which ends its animation before this effect reruns.
      if (!active || !isClosing()) return;
      active = false;
      finish();
    };
    onCleanup(() => {
      active = false;
      clearTimeout(timer);
    });

    // The class that starts the animation is in the DOM only after this render.
    afterNextRender(
      () => {
        const surface = element();
        if (surface && typeof surface.getAnimations !== 'function') {
          surface.addEventListener('animationend', end);
          timer = setTimeout(end, EXIT_LIMIT);
          return;
        }

        const running = surface?.getAnimations() ?? [];
        if (running.length === 0) end();
        else void Promise.allSettled(running.map((animation) => animation.finished)).then(end);
      },
      { injector },
    );
  });
}
