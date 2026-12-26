import { computed, Directive, inject } from '@angular/core';

import { injectKuiAuthoredAttribute } from '../../utils/kui-authored-attribute.util';
import { wireKuiFieldGroup } from '../field/kui-field-group-wiring.util';
import { KUI_FIELD } from '../field/kui-field-host.token';
import { KUI_RADIO_GROUP, type KuiRadioGroupContext } from './kui-radio-group-context.token';

/**
 * Names a set of native radios. Inside `kui-field` the group takes the field label as its name, the
 * hint and the error as its description, and the required and invalid state. A name written on the
 * element wins. Outside a field, set `aria-label` or `aria-labelledby`.
 *
 * The group has no value: the radios keep their native `name` or `[formField]`, which already gives
 * them one choice and the arrow keys.
 *
 * @example
 * ```html
 * <kui-field label="Plan" hint="Choose a billing plan">
 *   <div kuiRadioGroup>
 *     <label><input kuiRadio type="radio" name="plan" value="starter" /> Starter</label>
 *     <label><input kuiRadio type="radio" name="plan" value="pro" /> Pro</label>
 *   </div>
 * </kui-field>
 * ```
 */
@Directive({
  selector: '[kuiRadioGroup]',
  host: {
    role: 'radiogroup',
    '[attr.aria-required]': 'ariaRequired()',
    '[attr.aria-invalid]': 'ariaInvalid()',
  },
  providers: [{ provide: KUI_RADIO_GROUP, useExisting: KuiRadioGroup }],
})
export class KuiRadioGroup implements KuiRadioGroupContext {
  /** @internal */
  readonly field = inject(KUI_FIELD, { optional: true, host: true });

  private readonly authoredRequired = injectKuiAuthoredAttribute('aria-required');
  private readonly authoredInvalid = injectKuiAuthoredAttribute('aria-invalid');

  protected readonly ariaRequired = computed(
    () => this.field?.ariaRequired() ?? this.authoredRequired,
  );
  protected readonly ariaInvalid = computed(() =>
    this.field?.invalid() ? 'true' : this.authoredInvalid,
  );

  constructor() {
    wireKuiFieldGroup();
  }
}
