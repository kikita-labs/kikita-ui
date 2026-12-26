import { InjectionToken } from '@angular/core';

import type { KuiFieldHost } from '../field/kui-field-host.token';

/** What a radio needs to know about the `[kuiRadioGroup]` around it. */
export interface KuiRadioGroupContext {
  /** The field the group is connected with, or `null` outside a field. */
  readonly field: KuiFieldHost | null;
}

/** Injection token used by `kuiRadio` to find its group. */
export const KUI_RADIO_GROUP = new InjectionToken<KuiRadioGroupContext>('KuiRadioGroupContext');
