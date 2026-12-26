import { Component, signal } from '@angular/core';
import { email, form, FormField, required } from '@angular/forms/signals';

import { KuiField, KuiInput, provideKuiDefaults } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';

import { createFieldErrorTexts } from './helpers';

/** Shows one text per error kind for validators that carry no message of their own. */
@Component({
  selector: 'app-field-error-message',
  imports: [FormField, KuiField, KuiInput, PlaygroundExampleCard, TranslocoPipe],
  providers: [provideKuiDefaults(() => ({ field: { errorMessage: createFieldErrorTexts() } }))],
  templateUrl: './field-error-message.html',
})
export class FieldErrorMessage {
  protected readonly errorForm = form(signal({ email: '' }), (path) => {
    required(path.email);
    email(path.email);
  });
}
