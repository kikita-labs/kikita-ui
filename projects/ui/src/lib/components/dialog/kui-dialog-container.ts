import { CdkTrapFocus } from '@angular/cdk/a11y';
import type { ComponentPortal } from '@angular/cdk/portal';
import { CdkPortalOutlet } from '@angular/cdk/portal';
import type { ComponentRef, ElementRef } from '@angular/core';
import { Component, inject, signal, viewChild, ViewEncapsulation } from '@angular/core';

import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import { KuiDefaults } from '../../providers/kui-defaults';
import { kuiIdFactory } from '../../utils/kui-id.util';
import { attachKuiModalContent, createKuiModal } from '../../utils/kui-modal.util';
import { injectKuiSurfaceTitle } from '../../utils/kui-surface-title.util';
import { injectKuiGlyph } from '../icon/inject-kui-glyph';
import { KUI_GLYPH_X } from '../icon/kui-chrome-glyphs';
import { KuiGlyph } from '../icon/kui-glyph';
import type { KuiDialogAppearance, KuiDialogSize } from './kui-dialog.types';

/**
 * @internal
 * CDK overlay shell for a dialog: renders the backdrop and the panel,
 * manages open/close animations, focus trap, and backdrop-click dismissal.
 * Not part of the public API.
 */
@Component({
  selector: 'kui-dialog-container',
  templateUrl: './kui-dialog-container.html',
  imports: [CdkPortalOutlet, CdkTrapFocus, KuiGlyph],
  encapsulation: ViewEncapsulation.None,
})
/** Renders the modal dialog surface used by the dialog service. */
export class KuiDialogContainer {
  private readonly nextId = kuiIdFactory();
  private readonly dialogDefaults = inject(KuiDefaults).get('dialog');
  protected readonly t = injectKuiMessages('dialog');

  /** Id of the projected title; without one the default `label` message names the panel. */
  protected readonly titleId = signal<string | null>(null);
  private readonly followTitle = injectKuiSurfaceTitle({
    className: 'kui-dialog-title',
    nextId: this.nextId,
    changed: (id) => this.titleId.set(id),
  });
  protected readonly common = injectKuiMessages('common');

  protected readonly closeGlyph = injectKuiGlyph({
    role: 'close',
    slot: () => this.dialogDefaults()?.closeIcon,
    fallback: KUI_GLYPH_X,
  });

  private readonly portalOutlet = viewChild.required(CdkPortalOutlet);
  private readonly backdrop = viewChild.required<ElementRef<HTMLElement>>('backdrop');
  private readonly dialogPanel = viewChild.required<ElementRef<HTMLElement>>('dialogPanel');

  /** @internal Set by the service after the component is created. */
  _size: KuiDialogSize = 'md';
  /** @internal Set by the service after the component is created. */
  _appearance: KuiDialogAppearance = 'default';
  /** @internal Set by the service after the component is created. */
  _dismissable = true;
  /** @internal Set via `_closable.set()` by the service after the component is created. */
  readonly _closable = signal(true);

  private readonly modal = createKuiModal({
    element: () => this.backdrop().nativeElement,
    closeOnBackdrop: () => this._dismissable,
  });

  protected readonly isClosing = this.modal.isClosing;
  protected readonly onBackdropPointerDown = this.modal.onBackdropPointerDown;
  protected readonly onBackdropClick = this.modal.onBackdropClick;

  /** Emits the close result after the exit animation finishes. */
  readonly closed = this.modal.closed;

  /** Begin the close animation; `closed` emits after it. */
  readonly close = this.modal.close;

  /** Attach the user-provided dialog component inside the panel. */
  attachContent<T>(portal: ComponentPortal<T>): ComponentRef<T> {
    const ref = attachKuiModalContent(this.portalOutlet(), portal);
    // Content is rendered synchronously by this point. If the projected content
    // already brings its own `.kui-dialog-close` (older manual markup), skip the
    // auto-rendered one instead of showing two close buttons. Scoped to the
    // attached content's own root so it never matches our own button, which is
    // a sibling of the portal outlet, not a descendant of it.
    const contentRoot = ref.location.nativeElement as HTMLElement;
    if (contentRoot.querySelector('.kui-dialog-close')) {
      this._closable.set(false);
    }
    this.followTitle(this.dialogPanel().nativeElement);
    return ref;
  }
}
