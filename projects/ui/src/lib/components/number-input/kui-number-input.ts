import { isPlatformBrowser } from '@angular/common';
import type { AfterViewInit, DoCheck, OnDestroy } from '@angular/core';
import {
  booleanAttribute,
  computed,
  Directive,
  DOCUMENT,
  effect,
  ElementRef,
  inject,
  input,
  output,
  PLATFORM_ID,
  Renderer2,
} from '@angular/core';

import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import type { KuiNumberInputMessages } from '../../i18n/kui-messages.interface';
import { KuiDefaults } from '../../providers/kui-defaults';
import { injectKuiRootSizeDefault } from '../../providers/kui-defaults.util';
import type { KuiSize } from '../../types';
import {
  createKuiControlSize,
  createKuiFieldWiring,
} from '../../utils/kui-field-control-wiring.util';
import { KUI_FIELD } from '../field/kui-field-host.token';

/** Layout of the increment/decrement controls. */
export type KuiNumberInputVariant = 'stacked' | 'split';

const PRESS_DELAY_MS = 400;
const PRESS_INTERVAL_MS = 80;

/** Number of decimals of a finite number, also in exponent form (`1e-7` has seven). */
function countDecimals(value: number): number {
  const [mantissa, exponent] = String(value).split('e');
  const decimals = mantissa.split('.')[1]?.length ?? 0;

  return Math.max(0, decimals - Number(exponent ?? 0));
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Applies Kikita UI number-input styling and increment/decrement controls to a native
 * `input[type=number]`. It wraps the input in a `.kui-number-input` container and injects minus /
 * plus buttons. Native keyboard behavior (ArrowUp/Down, Home, End), Angular forms, and `kui-field`
 * wiring work without extra configuration. Press and hold a button to auto-increment, accelerating
 * after a 400 ms delay in 80 ms steps.
 *
 * @example
 * ```html
 * <input type="number" kuiNumberInput min="0" max="100" [(ngModel)]="qty" />
 *
 * <kui-field label="Count" hint="1-100">
 *   <input type="number" kuiNumberInput min="1" max="100" [(ngModel)]="qty" />
 * </kui-field>
 * ```
 */
@Directive({
  selector: 'input[type=number][kuiNumberInput]',
  host: {
    class: 'kui-number-input__input',
    '(input)': 'emitValue(false)',
    '(change)': 'emitValue(true)',
    '[attr.id]': 'inputId()',
    '[attr.aria-describedby]': 'describedBy()',
    '[attr.aria-required]': 'ariaRequired()',
    '[attr.aria-invalid]': 'effectiveInvalid() ? "true" : null',
  },
})
export class KuiNumberInput implements AfterViewInit, DoCheck, OnDestroy {
  /** Control height matched to `--kui-control-height-*` tokens. Defaults to the size set on the parent field, then `defaults.numberInput.size`, then the field's own default, then the global `defaults.size`, then `'md'`. */
  readonly size = input<KuiSize | undefined>();

  /**
   * Button layout: `split` = minus/plus on sides (recommended), `stacked` = arrows stacked on the right.
   * Defaults to `defaults.numberInput.variant`, then `'split'`.
   */
  readonly variant = input<KuiNumberInputVariant | undefined>();

  /** Applies error border. Also inherited from a parent `kui-field` with an error. */
  readonly invalidInput = input(false, { alias: 'invalid', transform: booleanAttribute });

  /** Id override for the native input. Falls back to the parent `kui-field` control id. */
  readonly id = input<string | undefined>();

  /**
   * Emits the number in the field after every edit and step, `null` when it is empty. Together with
   * the native `value` property it makes `[(value)]` work: `[(value)]="amount"`. Forms bindings
   * (`[formField]`, `[(ngModel)]`) do not need it.
   */
  readonly valueChange = output<number | null>();

  private readonly el = inject(ElementRef<HTMLInputElement>);
  private readonly renderer = inject(Renderer2);
  private readonly doc = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly field = inject(KUI_FIELD, { optional: true, host: true });
  private readonly numberInputDefaults = inject(KuiDefaults).get('numberInput');
  /** Per-instance text overrides; they win over the scoped and root messages. */
  readonly messages = input<Partial<KuiNumberInputMessages> | undefined>();

  private readonly t = injectKuiMessages('numberInput', () => this.messages());
  private readonly rootDefaultSize = injectKuiRootSizeDefault();

  private readonly wiring = createKuiFieldWiring({
    field: this.field,
    id: this.id,
    invalid: this.invalidInput,
  });

  /** @internal */
  protected readonly inputId = this.wiring.hostId;

  /** @internal */
  protected readonly effectiveInvalid = this.wiring.invalid;

  /** @internal */
  protected readonly describedBy = this.wiring.describedBy;

  /** @internal */
  protected readonly ariaRequired = this.wiring.ariaRequired;

  protected readonly effectiveVariant = computed(
    () => this.variant() ?? this.numberInputDefaults()?.variant ?? 'split',
  );

  protected readonly effectiveSize = createKuiControlSize({
    field: this.field,
    local: this.size,
    keyDefault: computed(() => this.numberInputDefaults()?.size),
    root: this.rootDefaultSize,
  });

  private containerEl!: HTMLElement;
  private decBtn!: HTMLElement;
  private incBtn!: HTMLElement;

  private _pressTimer: ReturnType<typeof setTimeout> | null = null;
  private _pressInterval: ReturnType<typeof setInterval> | null = null;
  private _unlisten: (() => void)[] = [];
  private _lastState = '';
  /** An edit was not emitted yet because its text is not a number so far. */
  private _hasPending = false;
  private _typed: { readonly text: string; readonly value: number | null } | null = null;
  private readonly _isBrowser = isPlatformBrowser(this.platformId);

  constructor() {
    // The step buttons are built once after the view exists; keep their names in step with the messages.
    effect(() => {
      const t = this.t();
      if (this.decBtn) this.renderer.setAttribute(this.decBtn, 'aria-label', t.decrease);
      if (this.incBtn) this.renderer.setAttribute(this.incBtn, 'aria-label', t.increase);
    });

    // Read signals before the guard so they are tracked as dependencies
    // even on the first run when containerEl is not yet built (same pattern as kuiSlider).
    effect(() => {
      const size = this.effectiveSize();
      const invalid = this.effectiveInvalid();
      if (!this.containerEl) return;

      this.renderer.setAttribute(this.containerEl, 'data-kui-size', size);

      if (invalid) {
        this.renderer.setAttribute(this.containerEl, 'data-kui-invalid', '');
      } else {
        this.renderer.removeAttribute(this.containerEl, 'data-kui-invalid');
      }
    });
  }

  ngAfterViewInit(): void {
    if (!this._isBrowser) return;
    this._buildDOM();
    this._syncState();
  }

  /** @internal */
  protected emitValue(final: boolean): void {
    const native: HTMLInputElement = this.el.nativeElement;
    const value = native.value === '' ? null : Number(native.value);

    // `-` and `1e` are on the way to a number and read as empty, `-0` is the start of `-0.5`.
    const isPartial = native.validity.badInput || Object.is(value, -0);
    this._typed = final ? null : { text: native.value, value };
    if (final && !this._hasPending) return;

    this._hasPending = isPartial && !final;
    if (!this._hasPending) this.valueChange.emit(value);
  }

  ngDoCheck(): void {
    this._keepTypedText();
    if (!this.containerEl) return;
    const native = this.el.nativeElement;
    const state = `${native.min}|${native.max}|${native.value}|${native.disabled}|${native.readOnly}`;
    if (state === this._lastState) return;
    this._lastState = state;
    this._syncState();
  }

  ngOnDestroy(): void {
    this._clearPress();
    this._unlisten.forEach((fn) => fn());
    this._unlisten = [];
    this._teardownDOM();
  }

  /**
   * `[(value)]` writes the emitted number back into the field and would turn a half-typed `1.0`
   * (on the way to `1.04`) into `1`.
   */
  private _keepTypedText(): void {
    const native: HTMLInputElement = this.el.nativeElement;
    const typed = this._typed;
    if (!typed || native.value === typed.text) return;

    if (native.value !== '' && Number(native.value) === typed.value) native.value = typed.text;
    else this._typed = null;
  }

  private _buildDOM(): void {
    const native = this.el.nativeElement;

    // A hydrated client instance re-runs ngAfterViewInit on the same DOM a server-side instance
    // already wrapped; adopt that structure instead of wrapping it a second time.
    const existingContainer = native.parentElement;
    if (existingContainer?.classList.contains('kui-number-input')) {
      this._adoptDOM(existingContainer, native);
      return;
    }

    const parent = native.parentNode!;

    this.containerEl = this.renderer.createElement('div');
    this.renderer.addClass(this.containerEl, 'kui-number-input');
    if (this.effectiveVariant() === 'stacked') {
      this.renderer.addClass(this.containerEl, 'kui-number-input--stacked');
    }
    this.renderer.setAttribute(this.containerEl, 'data-kui-size', this.effectiveSize());

    this.renderer.insertBefore(parent, this.containerEl, native);

    if (this.effectiveVariant() === 'split') {
      this._buildVariantSplit(native);
    } else {
      this._buildVariantStacked(native);
    }

    this._unlisten.push(
      this.renderer.listen(native, 'input', () => this._syncState()),
      this.renderer.listen(native, 'change', () => this._syncState()),
    );
  }

  private _adoptDOM(container: HTMLElement, native: HTMLElement): void {
    this.containerEl = container;
    this.decBtn = container.querySelector<HTMLElement>(
      '.kui-number-input__btn--dec, .kui-number-input__arrow--dec',
    )!;
    this.incBtn = container.querySelector<HTMLElement>(
      '.kui-number-input__btn--inc, .kui-number-input__arrow--inc',
    )!;

    this._wirePressEvents(this.decBtn, () => this._step(-1));
    this._wirePressEvents(this.incBtn, () => this._step(1));
    this._unlisten.push(
      this.renderer.listen(native, 'input', () => this._syncState()),
      this.renderer.listen(native, 'change', () => this._syncState()),
    );
  }

  private _buildVariantSplit(native: HTMLElement): void {
    this.decBtn = this._createBtn(
      ['kui-number-input__btn', 'kui-number-input__btn--dec'],
      this.t().decrease,
      this._createMinusIcon(),
    );
    this.renderer.appendChild(this.containerEl, this.decBtn);
    this.renderer.appendChild(this.containerEl, native);

    this.incBtn = this._createBtn(
      ['kui-number-input__btn', 'kui-number-input__btn--inc'],
      this.t().increase,
      this._createPlusIcon(),
    );
    this.renderer.appendChild(this.containerEl, this.incBtn);

    this._wirePressEvents(this.decBtn, () => this._step(-1));
    this._wirePressEvents(this.incBtn, () => this._step(1));
  }

  private _buildVariantStacked(native: HTMLElement): void {
    this.renderer.appendChild(this.containerEl, native);

    const arrowsEl = this.renderer.createElement('div');
    this.renderer.addClass(arrowsEl, 'kui-number-input__arrows');

    this.incBtn = this._createBtn(
      ['kui-number-input__arrow', 'kui-number-input__arrow--inc'],
      this.t().increase,
      this._createChevronIcon('up'),
    );
    this.renderer.appendChild(arrowsEl, this.incBtn);

    this.decBtn = this._createBtn(
      ['kui-number-input__arrow', 'kui-number-input__arrow--dec'],
      this.t().decrease,
      this._createChevronIcon('down'),
    );
    this.renderer.appendChild(arrowsEl, this.decBtn);

    this.renderer.appendChild(this.containerEl, arrowsEl);

    this._wirePressEvents(this.decBtn, () => this._step(-1));
    this._wirePressEvents(this.incBtn, () => this._step(1));
  }

  private _wirePressEvents(btn: HTMLElement, fn: () => void): void {
    const start = (event: PointerEvent) => {
      if (event.button !== 0) return;
      const native = this.el.nativeElement;
      if (native.disabled || native.readOnly) return;
      this._startPress(fn);
    };
    const end = () => this._clearPress();

    this._unlisten.push(
      this.renderer.listen(btn, 'pointerdown', start),
      this.renderer.listen(btn, 'pointerup', end),
      this.renderer.listen(btn, 'pointerleave', end),
      this.renderer.listen(btn, 'pointercancel', end),
      // Assistive technology clicks without a pointer sequence.
      this.renderer.listen(btn, 'click', (event: MouseEvent) => {
        if (event.detail === 0) fn();
      }),
      // Firefox clicks on the release of Space even when its keydown was handled.
      this.renderer.listen(btn, 'keyup', (event: KeyboardEvent) => {
        if (event.key === ' ') event.preventDefault();
      }),
      this.renderer.listen(btn, 'keydown', (event: KeyboardEvent) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        fn();
      }),
    );
  }

  private _syncState(): void {
    const native = this.el.nativeElement;
    const value = parseFloat(native.value);
    const min = native.min !== '' ? parseFloat(native.min) : undefined;
    const max = native.max !== '' ? parseFloat(native.max) : undefined;

    const atMin = min !== undefined && !isNaN(value) && value <= min;
    const atMax = max !== undefined && !isNaN(value) && value >= max;

    const controlDisabled = native.disabled || native.readOnly;

    this._setButtonDisabled(this.decBtn, atMin, controlDisabled);
    this._setButtonDisabled(this.incBtn, atMax, controlDisabled);

    // Reflect native disabled/readonly to container.
    if (native.disabled) {
      this.renderer.setAttribute(this.containerEl, 'data-kui-disabled', '');
    } else {
      this.renderer.removeAttribute(this.containerEl, 'data-kui-disabled');
    }

    if (native.readOnly) {
      this.renderer.setAttribute(this.containerEl, 'data-kui-readonly', '');
    } else {
      this.renderer.removeAttribute(this.containerEl, 'data-kui-readonly');
    }
  }

  /**
   * A step button that reached its limit is only marked `aria-disabled`, so a keyboard user who
   * pressed it keeps focus; a natively disabled button would drop focus to the document body. The
   * whole control being disabled or read-only still disables the buttons natively.
   */
  private _setButtonDisabled(btn: HTMLElement, atLimit: boolean, controlDisabled: boolean): void {
    if (atLimit || controlDisabled) {
      this.renderer.setAttribute(btn, 'aria-disabled', 'true');
    } else {
      this.renderer.removeAttribute(btn, 'aria-disabled');
    }

    if (controlDisabled) {
      this.renderer.setAttribute(btn, 'disabled', '');
    } else {
      this.renderer.removeAttribute(btn, 'disabled');
    }
  }

  private _step(direction: 1 | -1): void {
    const native = this.el.nativeElement;
    if (native.disabled || native.readOnly) return;

    const current = parseFloat(native.value) || 0;
    const step = parseFloat(native.step) || 1;
    const min = native.min !== '' ? parseFloat(native.min) : undefined;
    const max = native.max !== '' ? parseFloat(native.max) : undefined;

    // Prevent stepping past the boundary.
    if (direction === -1 && min !== undefined && current <= min) return;
    if (direction === 1 && max !== undefined && current >= max) return;

    let next = current + direction * step;
    // 0.1 + 0.2 is 0.30000000000000004: keep the decimals the value and the step really have.
    const decimals = Math.max(countDecimals(current), countDecimals(step));
    if (decimals <= 100) next = Number(next.toFixed(decimals));
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);

    native.value = String(next);
    // Dispatch input event so Angular forms and listeners are notified.
    native.dispatchEvent(new Event('input', { bubbles: true }));
    this._syncState();
  }

  private _startPress(fn: () => void): void {
    fn();
    this._pressTimer = setTimeout(() => {
      this._pressInterval = setInterval(fn, PRESS_INTERVAL_MS);
    }, PRESS_DELAY_MS);
  }

  private _clearPress(): void {
    if (this._pressTimer !== null) {
      clearTimeout(this._pressTimer);
      this._pressTimer = null;
    }
    if (this._pressInterval !== null) {
      clearInterval(this._pressInterval);
      this._pressInterval = null;
    }
  }

  private _createBtn(classes: string[], label: string, icon: Element): HTMLElement {
    const btn: HTMLElement = this.renderer.createElement('button');
    classes.forEach((c) => this.renderer.addClass(btn, c));
    this.renderer.setAttribute(btn, 'type', 'button');
    this.renderer.setAttribute(btn, 'aria-label', label);
    this.renderer.appendChild(btn, icon);
    return btn;
  }

  private _createSvg(viewBox: string): Element {
    const svg = this.doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', viewBox);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    // Rendered size is controlled by CSS (--_icon or explicit width/height on the element).
    svg.setAttribute('width', '1em');
    svg.setAttribute('height', '1em');
    return svg;
  }

  private _createLine(attrs: Record<string, string>): Element {
    const el = this.doc.createElementNS(SVG_NS, 'line');
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return el;
  }

  private _createPolyline(points: string): Element {
    const el = this.doc.createElementNS(SVG_NS, 'polyline');
    el.setAttribute('points', points);
    el.setAttribute('stroke', 'currentColor');
    el.setAttribute('stroke-width', '1.5');
    el.setAttribute('stroke-linecap', 'round');
    el.setAttribute('stroke-linejoin', 'round');
    return el;
  }

  private _createMinusIcon(): Element {
    const svg = this._createSvg('0 0 12 12');
    svg.appendChild(
      this._createLine({
        x1: '2.5',
        y1: '6',
        x2: '9.5',
        y2: '6',
        stroke: 'currentColor',
        'stroke-width': '1.5',
        'stroke-linecap': 'round',
      }),
    );
    return svg;
  }

  private _createPlusIcon(): Element {
    const svg = this._createSvg('0 0 12 12');
    svg.appendChild(
      this._createLine({
        x1: '6',
        y1: '2.5',
        x2: '6',
        y2: '9.5',
        stroke: 'currentColor',
        'stroke-width': '1.5',
        'stroke-linecap': 'round',
      }),
    );
    svg.appendChild(
      this._createLine({
        x1: '2.5',
        y1: '6',
        x2: '9.5',
        y2: '6',
        stroke: 'currentColor',
        'stroke-width': '1.5',
        'stroke-linecap': 'round',
      }),
    );
    return svg;
  }

  private _createChevronIcon(direction: 'up' | 'down'): Element {
    const svg = this._createSvg('0 0 8 8');
    svg.appendChild(this._createPolyline(direction === 'up' ? '1,6 4,2.5 7,6' : '1,2 4,5.5 7,2'));
    return svg;
  }

  private _teardownDOM(): void {
    if (!this.containerEl) return;

    const native = this.el.nativeElement;
    const parent = this.containerEl.parentNode;

    if (!parent) return;

    if (native.parentNode === this.containerEl) {
      this.renderer.insertBefore(parent, native, this.containerEl);
    }

    this.renderer.removeChild(parent, this.containerEl);
  }
}
