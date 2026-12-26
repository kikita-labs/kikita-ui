import { Component, signal } from '@angular/core';

import {
  KuiAvatar,
  KuiDropdown,
  KuiField,
  KuiOption,
  KuiSelect,
  KuiSelectValue,
} from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';

import { SELECT_VALUE_TEMPLATE_FIELDS, SELECT_VALUE_TEMPLATE_PEOPLE } from './constants';

/** Shows `kuiSelectValue` in a single Select at every size, with a long value and disabled. */
@Component({
  selector: 'app-select-value-template',
  imports: [
    KuiAvatar,
    KuiDropdown,
    KuiField,
    KuiOption,
    KuiSelect,
    KuiSelectValue,
    PlaygroundExampleCard,
    TranslocoPipe,
  ],
  templateUrl: './select-value-template.html',
  styleUrl: './select-value-template.scss',
})
export class SelectValueTemplate {
  protected readonly people = SELECT_VALUE_TEMPLATE_PEOPLE;
  protected readonly fields = SELECT_VALUE_TEMPLATE_FIELDS.map((field) => ({
    ...field,
    value: signal<string | null>(field.initial),
  }));
}
