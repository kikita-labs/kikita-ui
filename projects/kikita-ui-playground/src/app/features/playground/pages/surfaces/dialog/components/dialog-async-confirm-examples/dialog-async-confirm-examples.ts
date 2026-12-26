import { Component, DestroyRef, inject, signal } from '@angular/core';

import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { type Observable, timer } from 'rxjs';
import { map, switchMap, take, tap } from 'rxjs/operators';

import { KuiButton, kuiConfirm, KuiText, KuiToast } from '@kikita-labs/ui';

import { DialogExampleActions } from '@features/playground/pages/surfaces/dialog/components/dialog-example-actions';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

import { DIALOG_REQUEST_DURATION } from './constants';

/** Shows a confirmation that waits for its request, with a request that works and one that fails first. */
@Component({
  selector: 'app-dialog-async-confirm-examples',
  imports: [DialogExampleActions, KuiButton, KuiText, TranslocoPipe],
  templateUrl: './dialog-async-confirm-examples.html',
})
export class DialogAsyncConfirmExamples {
  private readonly destroyRef = inject(DestroyRef);

  private readonly transloco = inject(TranslocoService);

  private readonly toast = inject(KuiToast);

  private readonly confirm = kuiConfirm();

  protected readonly deleted = signal(false);

  /** Asks for a confirmation; the first `failures` requests are refused. */
  protected open(failures: number): void {
    let left = failures;
    this.deleted.set(false);

    this.transloco
      .selectTranslate<string[]>(
        [
          'labels.dangerConfirmTitle',
          'labels.dangerConfirmBody',
          'actions.delete',
          'actions.cancel',
          'status.requestFailed',
        ],
        {},
        { scope: 'dialog' },
      )
      .pipe(
        take(1),
        switchMap(([title, message, confirmLabel, cancelLabel, failed]) =>
          this.confirm({
            title,
            message,
            confirmLabel,
            cancelLabel,
            appearance: 'danger',
            onConfirm: () =>
              this.request(left-- <= 0).pipe(
                tap((done) => {
                  if (!done) this.toast.open({ title: failed, appearance: 'danger' });
                }),
              ),
          }),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((confirmed) => this.deleted.set(confirmed === true));
  }

  private request(succeeds: boolean): Observable<boolean> {
    return timer(DIALOG_REQUEST_DURATION).pipe(map(() => succeeds));
  }
}
