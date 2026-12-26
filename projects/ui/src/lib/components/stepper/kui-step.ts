import { NgTemplateOutlet } from '@angular/common';
import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';

import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import { injectKuiGlyph } from '../icon/inject-kui-glyph';
import { KUI_GLYPH_CHECK, KUI_GLYPH_X } from '../icon/kui-chrome-glyphs';
import { KuiGlyph } from '../icon/kui-glyph';
import { KuiStepIcon, type KuiStepIconContext } from './kui-step-icon';
import { KUI_STEPPER_CONTEXT } from './kui-stepper-context.token';

/** Visual state of a `kui-step`, derived from its position relative to the stepper's currentIndex. */
export type KuiStepState = 'done' | 'current' | 'upcoming' | 'disabled' | 'error';

/**
 * A single step inside `kui-stepper`. State is not set directly; it is derived
 * from the step's position relative to the parent's `currentIndex` and this
 * step's own `hasError` flag. A step after an errored step is automatically `disabled`.
 *
 * @example
 * ```html
 * <kui-step label="Payment" description="Card declined" [hasError]="true" />
 * ```
 */
@Component({
  imports: [KuiGlyph, NgTemplateOutlet],
  selector: 'kui-step',
  templateUrl: './kui-step.html',
  host: {
    class: 'kui-step',
    role: 'listitem',
    '[attr.data-kui-state]': 'state()',
    '[attr.aria-current]': "state() === 'current' ? 'step' : null",
  },
  encapsulation: ViewEncapsulation.None,
})
/** Represents one step within a Kikita UI stepper. */
export class KuiStep {
  protected readonly checkGlyph = injectKuiGlyph({
    role: 'check',
    fallback: KUI_GLYPH_CHECK,
  });

  protected readonly errorGlyph = KUI_GLYPH_X;

  /** Step label text. */
  readonly label = input<string>('');
  /** Optional secondary line rendered under the label. */
  readonly description = input<string>('');
  /** Marks this step as errored. Overrides done/current for this step and disables later steps. */
  readonly hasError = input(false, { transform: booleanAttribute });
  /** Forces this step to render as disabled regardless of its position. */
  readonly disabled = input(false, { transform: booleanAttribute });

  private readonly ctx = inject(KUI_STEPPER_CONTEXT);
  private readonly t = injectKuiMessages('stepper', () => this.ctx.messages());

  protected readonly index = computed(() => this.ctx.steps().indexOf(this));

  private readonly errorIndex = computed(() =>
    this.ctx.steps().findIndex((step) => step.hasError()),
  );

  protected readonly state = computed<KuiStepState>(() => {
    if (this.hasError()) return 'error';

    const errorIndex = this.errorIndex();
    if (errorIndex !== -1 && this.index() > errorIndex) return 'disabled';
    if (this.disabled()) return 'disabled';

    const current = this.ctx.currentIndex();
    if (this.index() < current) return 'done';
    if (this.index() === current) return 'current';
    return 'upcoming';
  });

  private readonly icon = contentChild(KuiStepIcon);

  /** The icon template, or `undefined` in a compact stepper, which shows dots. */
  protected readonly iconTemplate = computed(() =>
    this.ctx.effectiveCompact() ? undefined : this.icon()?.templateRef,
  );
  protected readonly iconContext = computed<KuiStepIconContext>(() => ({
    $implicit: this.index(),
    state: this.state(),
  }));

  protected readonly lineBeforeDone = computed(() => this.index() <= this.ctx.currentIndex());
  protected readonly lineAfterDone = computed(() => this.index() < this.ctx.currentIndex());

  protected readonly clickable = computed(() => {
    const s = this.state();
    return s === 'done' || (s === 'upcoming' && !this.ctx.effectiveLinear());
  });

  protected readonly circleLabel = computed(() =>
    this.state() === 'done'
      ? this.t().backToStep({ label: this.label() })
      : this.t().goToStep({ label: this.label() }),
  );

  protected onCircleClick(): void {
    this.ctx.goTo(this.index());
  }
}
