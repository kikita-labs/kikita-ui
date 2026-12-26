import { Component, signal } from '@angular/core';

import { KuiDropdown, KuiField, KuiTimePicker, KuiTimePickerPanel } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';

import { createPickerTime } from '../../helpers';

/** Shows a `minTime` later than `maxTime`, which is a range over midnight. */
@Component({
  selector: 'app-time-picker-overnight',
  imports: [
    KuiDropdown,
    KuiField,
    KuiTimePicker,
    KuiTimePickerPanel,
    PlaygroundExampleCard,
    TranslocoPipe,
  ],
  templateUrl: './time-picker-overnight.html',
  styleUrl: '../time-picker-grid.scss',
})
export class TimePickerOvernight {
  protected readonly minimumTime = createPickerTime(22, 0);
  protected readonly maximumTime = createPickerTime(6, 0);

  protected readonly shiftTime = signal<Date | null>(createPickerTime(23, 30));
  protected readonly emptyTime = signal<Date | null>(null);
}
