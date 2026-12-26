import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  ErrorHandler,
  inject,
  Injector,
  signal,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { defer, last, of } from 'rxjs';

import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import { injectKuiKeepFocus } from '../../utils/kui-keep-focus.util';
import { KuiButton } from '../button/kui-button';
import { injectKuiGlyph } from '../icon/inject-kui-glyph';
import { KUI_GLYPH_TRIANGLE_ALERT } from '../icon/kui-chrome-glyphs';
import { KuiGlyph } from '../icon/kui-glyph';
import type { KuiConfirmConfig } from './kui-confirm.types';
import type { KuiDialogContext, KuiDialogHost } from './kui-dialog-context.token';
import { KUI_DIALOG_CONTEXT } from './kui-dialog-context.token';

/**
 * @internal
 * Pre-built confirmation dialog rendered by {@link kuiConfirm}.
 * Not part of the public API; do not use directly.
 */
@Component({
  selector: 'kui-confirm',
  templateUrl: './kui-confirm-dialog.html',
  imports: [KuiButton, KuiGlyph],
  encapsulation: ViewEncapsulation.None,
})
/** Renders the default confirmation dialog content for `confirm()`. */
export class KuiConfirmDialog implements KuiDialogHost<boolean, KuiConfirmConfig> {
  protected readonly t = injectKuiMessages('dialog');

  protected readonly warningGlyph = injectKuiGlyph({
    role: 'statusWarning',
    fallback: KUI_GLYPH_TRIANGLE_ALERT,
  });

  public readonly dialogContext =
    inject<KuiDialogContext<boolean, KuiConfirmConfig>>(KUI_DIALOG_CONTEXT);
  protected readonly ctx = this.dialogContext;

  protected readonly confirmAppearance = computed(() =>
    this.ctx.appearance === 'danger' ? 'danger' : null,
  );

  /** Whether unfinished work of `onConfirm` blocks the buttons. */
  protected readonly running = signal(false);
  /** Keeps a second click from starting the work again, also while the dialog closes. */
  private confirmed = false;

  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly errorHandler = inject(ErrorHandler);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly confirmButton = viewChild.required('confirmButton', { read: ElementRef });

  // Both buttons are disabled while the work runs, so the panel itself has to hold the focus.
  private readonly keepFocus = injectKuiKeepFocus(() => {
    const panel = this.panel();
    panel?.setAttribute('tabindex', '-1');

    return panel;
  });

  protected confirm(): void {
    if (this.confirmed) return;

    const { onConfirm } = this.ctx.data;
    if (!onConfirm) {
      this.ctx.close(true);
      return;
    }

    this.confirmed = true;
    const work = defer(() => {
      const result = onConfirm();

      return typeof result === 'object' ? result : of(result);
    })
      .pipe(last(null, undefined), takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => (result === false ? this.resume() : this.ctx.close(true)),
        error: (error: unknown) => {
          this.resume();
          this.errorHandler.handleError(error);
        },
      });

    // Work that is already over must not flash a spinner.
    if (work.closed) return;
    this.running.set(true);
    this.keepFocus();
  }

  /** Makes the dialog usable again and gives the focus back to the confirm button. */
  private resume(): void {
    this.confirmed = false;
    this.running.set(false);
    afterNextRender(
      () => {
        const active = this.document.activeElement;
        if (!active || active === this.document.body || this.panel()?.contains(active)) {
          this.confirmButton().nativeElement.focus();
        }
      },
      { injector: this.injector },
    );
  }

  private panel(): HTMLElement | null {
    return this.host.closest<HTMLElement>('.kui-dialog');
  }
}
