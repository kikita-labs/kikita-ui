import {
  booleanAttribute,
  computed,
  Directive,
  effect,
  ElementRef,
  inject,
  input,
  Renderer2,
} from '@angular/core';

import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import { KUI_TABS_CONTEXT } from './kui-tabs-context.token';

/**
 * Tab trigger inside a `kui-tabs` container.
 * Use on `<button>` elements projected into `kui-tabs`.
 *
 * @example
 * ```html
 * <button kuiTab value="settings">Settings</button>
 * ```
 */
@Directive({
  selector: 'button[kuiTab]',
  host: {
    class: 'kui-tab',
    role: 'tab',
    type: 'button',
    '[attr.id]': 'tabId()',
    '[attr.aria-controls]': 'panelId()',
    '[attr.aria-selected]': 'isSelected()',
    '[attr.tabindex]': 'isTabStop() ? 0 : -1',
    '[attr.data-kui-selected]': 'isSelected() ? "" : null',
    '[attr.disabled]': 'disabled() ? "" : null',
    '(click)': 'select()',
  },
})
export class KuiTab {
  /** Value that identifies this tab. Must match the corresponding kuiTabPanel value. */
  readonly value = input<string>('');
  /**
   * Makes the tab unavailable: it takes no click and no focus, and the arrow keys skip it. A selected
   * tab that becomes disabled keeps its panel.
   */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** Shows a small danger dot next to the label without affecting selected state. */
  readonly hasError = input(false, { transform: booleanAttribute });
  /** Screen-reader text announced alongside the error dot. Defaults to the `tabs.errorIndicator` message. */
  readonly errorLabel = input<string | undefined>();

  private readonly context = inject(KUI_TABS_CONTEXT);
  private readonly t = injectKuiMessages('tabs', () => this.context.messages());
  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  private errorDotEl: HTMLElement | null = null;
  private errorSrEl: HTMLElement | null = null;

  protected readonly isSelected = computed(() => this.context.value() === this.value());
  /** The selected tab, or the first one while nothing is selected. */
  protected readonly isTabStop = computed(
    () => this.context.tabStop() === this.elementRef.nativeElement,
  );
  protected readonly tabId = computed(() => this.context.tabId(this.value()));
  protected readonly panelId = computed(() =>
    this.context.controlsPanels() ? this.context.panelId(this.value()) : null,
  );

  constructor() {
    effect(() => {
      if (this.hasError()) {
        this.showErrorDot();
      } else {
        this.hideErrorDot();
      }
    });
  }

  /** @internal */
  isDisabled(): boolean {
    return this.disabled();
  }

  /** @internal */
  select(): void {
    if (this.disabled()) return;
    this.context.select(this.value());
  }

  /** @internal */
  focusTab(): void {
    this.elementRef.nativeElement.focus();
  }

  private showErrorDot(): void {
    const button = this.elementRef.nativeElement;

    if (!this.errorDotEl) {
      const [existingDot, ...extraDots] = Array.from(
        button.querySelectorAll<HTMLElement>(':scope > .kui-tab-error-dot'),
      );

      this.errorDotEl = existingDot ?? this.renderer.createElement('span');
      this.renderer.addClass(this.errorDotEl, 'kui-tab-error-dot');
      this.renderer.setAttribute(this.errorDotEl, 'aria-hidden', 'true');

      if (!existingDot) {
        this.renderer.appendChild(button, this.errorDotEl);
      }

      extraDots.forEach((dot) => this.renderer.removeChild(button, dot));
    }

    if (!this.errorSrEl) {
      const [existingSr, ...extraSr] = Array.from(
        button.querySelectorAll<HTMLElement>(':scope > .kui-tab-error-sr'),
      );

      this.errorSrEl = existingSr ?? this.renderer.createElement('span');
      this.renderer.addClass(this.errorSrEl, 'kui-tab-error-sr');

      if (!existingSr) {
        this.renderer.appendChild(button, this.errorSrEl);
      }

      extraSr.forEach((sr) => this.renderer.removeChild(button, sr));
    }

    this.renderer.setProperty(
      this.errorSrEl,
      'textContent',
      this.errorLabel() ?? this.t().errorIndicator,
    );
  }

  private hideErrorDot(): void {
    const button = this.elementRef.nativeElement;

    if (this.errorDotEl) {
      this.renderer.removeChild(button, this.errorDotEl);
      this.errorDotEl = null;
    }

    if (this.errorSrEl) {
      this.renderer.removeChild(button, this.errorSrEl);
      this.errorSrEl = null;
    }
  }
}
