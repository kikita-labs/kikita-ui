import { DestroyRef, inject } from '@angular/core';

/** Options of {@link injectKuiSurfaceTitle}. */
export interface KuiSurfaceTitleOptions {
  /** Class of the title element, without a dot. Also the prefix of a generated id. */
  readonly className: string;
  readonly nextId: (prefix: string) => string;
  /** Receives the id of the title, or `null` while there is none. */
  readonly changed: (id: string | null) => void;
}

/**
 * Finds the title inside a projected surface and keeps following it: a title rendered by `@if` after
 * the data arrives, or replaced by another one, still names the surface. Call it in an injection
 * context, then call the returned function with the panel once the content is attached.
 */
export function injectKuiSurfaceTitle({
  className,
  nextId,
  changed,
}: KuiSurfaceTitleOptions): (panel: HTMLElement) => void {
  let observer: MutationObserver | null = null;
  inject(DestroyRef).onDestroy(() => observer?.disconnect());

  return (panel) => {
    const update = (): void => {
      const title = panel.querySelector<HTMLElement>(`.${className}`);
      if (title && !title.id) title.id = nextId(className);
      changed(title?.id ?? null);
    };

    update();
    observer?.disconnect();
    observer = new MutationObserver(update);
    observer.observe(panel, { childList: true, subtree: true });
  };
}
