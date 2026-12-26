import type { Signal } from '@angular/core';
import { InjectionToken } from '@angular/core';

import type { KuiStepperMessages } from '../../i18n/kui-messages.interface';
import type { KuiStep } from './kui-step';

/** Shared context provided by KuiStepper to projected `kui-step` children. */
export interface KuiStepperContext {
  readonly currentIndex: Signal<number>;
  /** Effective linear flag: the `linear` input, then `defaults.stepper.linear`, then `true`. */
  readonly effectiveLinear: Signal<boolean>;
  /** Effective compact flag: the `compact` input, then `defaults.stepper.compact`, then `false`. */
  readonly effectiveCompact: Signal<boolean>;
  readonly steps: Signal<readonly KuiStep[]>;
  readonly messages: Signal<Partial<KuiStepperMessages> | undefined>;
  goTo(index: number): void;
}

/** Injection token used by `kui-step` to access its parent stepper state. */
export const KUI_STEPPER_CONTEXT = new InjectionToken<KuiStepperContext>('KuiStepperContext');
