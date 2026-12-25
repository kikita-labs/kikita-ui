import { inject } from '@angular/core';

import type { KuiConfirmConfig } from './kui-confirm.types';
import { KuiConfirmDialog } from './kui-confirm-dialog';
import { KuiDialog } from './kui-dialog';
import { KuiDialogRef } from './kui-dialog-ref';

/**
 * Returns a function that opens a pre-built confirmation dialog.
 * Must be called in an injection context (component/directive constructor or field initializer).
 *
 * @example
 * ```typescript
 * private readonly confirm = kuiConfirm();
 *
 * protected delete(): void {
 *   this.confirm({ title: 'Delete?', appearance: 'danger', confirmLabel: 'Delete' })
 *     .subscribe(ok => { if (ok) { ... } });
 * }
 * ```
 */
export function kuiConfirm(): (config: KuiConfirmConfig) => KuiDialogRef<boolean> {
  const service = inject(KuiDialog);
  return (config: KuiConfirmConfig): KuiDialogRef<boolean> => {
    const dialog = service.open(KuiConfirmDialog, {
      data: config,
      size: 'sm',
      appearance: config.appearance ?? 'default',
      dismissable: false,
      closable: false,
    });
    const ref = new KuiDialogRef<boolean>();
    ref._requestClose = (result) => dialog.close(result);
    dialog.subscribe((result) => ref._complete(result ?? false));

    return ref;
  };
}
