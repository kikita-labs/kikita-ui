import type { OverlayRef } from '@angular/cdk/overlay';
import type { CdkPortalOutlet, ComponentPortal } from '@angular/cdk/portal';
import type { ComponentRef, Signal } from '@angular/core';
import { EventEmitter, signal } from '@angular/core';

import { finishKuiExit } from './kui-exit-animation.util';
import type { KuiFocusableElement } from './kui-focusable-element.util';

/** Options of {@link createKuiModal}. */
export interface KuiModalOptions {
  /** The element whose exit animation ends the closing. */
  readonly element: () => HTMLElement;

  /** Whether a click on the backdrop closes the surface. */
  readonly closeOnBackdrop: () => boolean;
}

/** The closing logic that the dialog and drawer containers share. */
export interface KuiModal {
  /** Whether the exit animation runs. */
  readonly isClosing: Signal<boolean>;

  /** Emits the close result after the exit animation. */
  readonly closed: EventEmitter<unknown>;

  /** Starts the exit animation. Does nothing when it already runs. */
  readonly close: (result?: unknown) => void;

  readonly onBackdropPointerDown: (event: PointerEvent) => void;

  /** Closes on a click whose press started on the backdrop too, not on one dragged out of the panel. */
  readonly onBackdropClick: () => void;
}

/** Creates the closing logic of a modal container. Call it in an injection context. */
export function createKuiModal({ element, closeOnBackdrop }: KuiModalOptions): KuiModal {
  const isClosing = signal(false);
  const closed = new EventEmitter<unknown>();
  let closeResult: unknown;
  let pressStartedOnBackdrop = false;

  finishKuiExit({ isClosing, element, finish: () => closed.emit(closeResult) });

  const close = (result?: unknown): void => {
    if (isClosing()) return;
    closeResult = result;
    isClosing.set(true);
  };

  return {
    isClosing: isClosing.asReadonly(),
    closed,
    close,
    onBackdropPointerDown: (event) => {
      pressStartedOnBackdrop = event.target === event.currentTarget;
    },
    onBackdropClick: () => {
      const started = pressStartedOnBackdrop;
      pressStartedOnBackdrop = false;
      if (started && closeOnBackdrop()) close();
    },
  };
}

/**
 * Attaches the consumer's component to the panel. Its host leaves the layout (`display: contents`), so
 * header, body and footer are direct flex children of the panel and the body can scroll.
 */
export function attachKuiModalContent<T>(
  outlet: CdkPortalOutlet,
  portal: ComponentPortal<T>,
): ComponentRef<T> {
  const ref = outlet.attachComponentPortal(portal);
  (ref.location.nativeElement as HTMLElement).style.display = 'contents';

  return ref;
}

/** What {@link connectKuiModal} needs from a modal container. */
export interface KuiModalContainer {
  readonly closed: EventEmitter<unknown>;
  close(result?: unknown): void;
}

/** Options of {@link connectKuiModal}. */
export interface KuiModalConnection {
  readonly overlayRef: OverlayRef;
  readonly container: KuiModalContainer;

  /** Whether Escape closes the surface. */
  readonly closeOnEscape: boolean;

  /** The element that had focus before the surface opened and gets it back. */
  readonly returnFocusTo: KuiFocusableElement | null;

  /** Receives the result once the overlay is gone. */
  readonly finish: (result: unknown) => void;
}

/** Ties a modal container to its overlay: Escape, disposal, returning focus and the result. */
export function connectKuiModal(options: KuiModalConnection): void {
  const { overlayRef, container, closeOnEscape, returnFocusTo, finish } = options;

  container.closed.subscribe((result) => {
    overlayRef.detach();
    overlayRef.dispose();
    if (returnFocusTo?.isConnected) returnFocusTo.focus();
    finish(result);
  });

  overlayRef.keydownEvents().subscribe((event) => {
    if (event.key !== 'Escape' || !closeOnEscape) return;
    event.stopPropagation();
    container.close();
  });
}
