import { Component, signal } from '@angular/core';
import { form, FormField, required } from '@angular/forms/signals';

import { KuiField, KuiRadio, KuiRadioGroup, KuiText } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';

/** Shows `kuiRadioGroup` named by its field, with the required and invalid state of the form. */
@Component({
  selector: 'app-radio-group',
  imports: [
    FormField,
    KuiField,
    KuiRadio,
    KuiRadioGroup,
    KuiText,
    PlaygroundExampleCard,
    TranslocoPipe,
  ],
  templateUrl: './radio-group.html',
  styleUrl: './radio-group.scss',
})
export class RadioGroup {
  protected readonly periods = ['monthly', 'yearly', 'twoYears'] as const;
  protected readonly periodForm = form(signal({ period: '' }), (path) => {
    required(path.period);
  });
}
