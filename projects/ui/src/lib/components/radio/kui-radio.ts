import { booleanAttribute, computed, Directive, inject, input } from '@angular/core';

import { KuiDefaults } from '../../providers/kui-defaults';
import { injectKuiRootSizeDefault } from '../../providers/kui-defaults.util';
import type { KuiSize } from '../../types';
import { injectKuiAuthoredAttribute } from '../../utils/kui-authored-attribute.util';
import {
  createKuiControlSize,
  createKuiFieldWiring,
} from '../../utils/kui-field-control-wiring.util';
import { KUI_FIELD } from '../field/kui-field-host.token';
import { KUI_RADIO_GROUP } from './kui-radio-group-context.token';

/** Applies Kikita UI radio styling and field ARIA wiring to native radio inputs. */
@Directive({
  selector: 'input[type=radio][kuiRadio]',
  host: {
    class: 'kui-radio',
    '[attr.data-kui-size]': 'effectiveSize()',
    '[attr.data-kui-invalid]': 'invalid() ? "" : null',
    '[attr.id]': 'hostId()',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-invalid]': 'invalid() ? "true" : null',
  },
})
export class KuiRadio {
  /** Radio size mapped to Kikita UI radio tokens. Defaults to the size set on the parent field, then `defaults.radio.size`, then the field's own default, then the global `defaults.size`, then `'md'`. */
  readonly size = input<KuiSize | undefined>();

  /** Marks the radio as invalid outside a `kui-field` error state. */
  readonly invalidInput = input(false, { alias: 'invalid', transform: booleanAttribute });

  /** Explicit id override. If omitted inside `kui-field`, the field id is used. */
  readonly id = input<string | undefined>();

  private readonly field = inject(KUI_FIELD, { optional: true, host: true });
  private readonly radioDefaults = inject(KuiDefaults).get('radio');
  private readonly rootDefaultSize = injectKuiRootSizeDefault();

  private readonly wiring = createKuiFieldWiring({
    field: this.field,
    id: this.id,
    invalid: this.invalidInput,
  });

  protected readonly hostId = this.wiring.hostId;

  protected readonly effectiveSize = createKuiControlSize({
    field: this.field,
    local: this.size,
    keyDefault: computed(() => this.radioDefaults()?.size),
    root: this.rootDefaultSize,
  });

  protected readonly invalid = this.wiring.invalid;

  private readonly group = inject(KUI_RADIO_GROUP, { optional: true });
  private readonly authoredDescription = injectKuiAuthoredAttribute('aria-describedby');

  /** A group of the same field carries the hint and the error, so they are not read twice. */
  protected readonly describedBy = computed(() =>
    this.field && this.group?.field === this.field
      ? this.authoredDescription
      : this.wiring.describedBy(),
  );
}
