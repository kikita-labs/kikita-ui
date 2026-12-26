import type { Observable } from 'rxjs';

import type { KuiDialogAppearance } from './kui-dialog.types';

/** Options for {@link kuiConfirm}. */
export interface KuiConfirmConfig {
  /** Dialog title shown in the header. */
  title: string;
  /** Optional body text. Omit for header-only layout. */
  message?: string;
  /** Visual intent. Affects icon color and confirm button appearance. Defaults to `'default'`. */
  appearance?: KuiDialogAppearance;
  /** Label for the confirm button. Defaults to the `dialog.confirm` message. */
  confirmLabel?: string;
  /** Label for the cancel button. Defaults to the `dialog.cancel` message. */
  cancelLabel?: string;
  /**
   * Work to do on confirm. The dialog stays open with a busy confirm button until the promise resolves
   * or the observable completes, and then closes with `true`. It stays open and usable again when the
   * (last) value is `false` or the work fails; an error goes to Angular's `ErrorHandler`.
   */
  onConfirm?: () => void | boolean | Promise<unknown> | Observable<unknown>;
}
