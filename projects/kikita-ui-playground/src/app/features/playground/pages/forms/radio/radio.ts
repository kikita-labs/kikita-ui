import { Component } from '@angular/core';

import { KuiText } from '@kikita-labs/ui';

import { TranslocoPipe } from '@jsverse/transloco';

import { RadioDefault, RadioGroup, RadioSizes, RadioStates } from './components';

/** Shows the Radio primitive's supported sizes and native interaction states. */
@Component({
  selector: 'app-radio',
  imports: [RadioDefault, RadioSizes, RadioStates, KuiText, TranslocoPipe, RadioGroup],
  templateUrl: './radio.html',
  styleUrl: './radio.scss',
})
export class Radio {}
