import { inject } from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';

import { toSignal } from '@angular/core/rxjs-interop';

import { TranslocoService } from '@jsverse/transloco';

/** Creates the `errorMessage` default with translated texts. Call it in an injection context. */
export function createFieldErrorTexts(): (error: ValidationError) => string | undefined {
  const texts = toSignal(
    inject(TranslocoService).selectTranslate<string[]>(
      ['errors.kindRequired', 'errors.kindEmail'],
      {},
      { scope: 'field' },
    ),
    { initialValue: [] },
  );

  return function fieldErrorText({ kind }): string | undefined {
    return { required: texts()[0], email: texts()[1] }[kind];
  };
}
