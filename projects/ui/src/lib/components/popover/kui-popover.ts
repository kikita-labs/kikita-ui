import { CdkTrapFocus } from '@angular/cdk/a11y';
import type { ConnectedPosition, OverlayRef } from '@angular/cdk/overlay';
import { Overlay } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { ViewportRuler } from '@angular/cdk/scrolling';
import { DOCUMENT } from '@angular/common';
import type { OnDestroy, TemplateRef } from '@angular/core';
import {
  afterRenderEffect,
  booleanAttribute,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  model,
  numberAttribute,
  signal,
  untracked,
  viewChild,
  ViewContainerRef,
  ViewEncapsulation,
} from '@angular/core';

import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import { KuiDefaults } from '../../providers/kui-defaults';
import { finishKuiExit } from '../../utils/kui-exit-animation.util';
import { placeFloatingPanel } from '../../utils/kui-floating-fallback.util';
import {
  createFloatingPositionStrategy,
  observeViewportResize,
  wireFloatingPanelDismissal,
} from '../../utils/kui-floating-panel.util';
import { kuiNextId } from '../../utils/kui-id.util';
import { optionalBooleanAttribute } from '../../utils/kui-input-transform.util';
import type {
  KuiPopoverAlign,
  KuiPopoverPlacement,
  KuiPopoverTriggerType,
} from './kui-popover.types';

function popoverOffsetAttribute(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined;
  const parsed = numberAttribute(value, 8);
  return Number.isFinite(parsed) ? parsed : 8;
}

function hoverDelayAttribute(value: unknown): number | undefined {
  if (value === undefined || value === null) return undefined;
  const parsed = numberAttribute(value, 100);
  return Number.isFinite(parsed) && parsed >= 0 ? Math.floor(parsed) : 100;
}

/** Space kept between a limited panel and the edge of the screen, in pixels. */
const VIEWPORT_MARGIN = 8;

/** A panel is not limited below this height, in pixels, however little room there is. */
const MIN_LIMITED_HEIGHT = 120;

/**
 * Floating content panel anchored to a trigger element.
 *
 * Pair with `[kuiPopoverFor]` on the trigger, or call `openFor(element)` imperatively.
 *
 * @example
 * ```html
 * <button [kuiPopoverFor]="pop" kuiButton>Open</button>
 * <kui-popover #pop>
 *   <p>Popover content</p>
 * </kui-popover>
 * ```
 */
@Component({
  selector: 'kui-popover',
  imports: [CdkTrapFocus],
  templateUrl: './kui-popover.html',
  encapsulation: ViewEncapsulation.None,
})
/** Renders an anchored popover surface with configurable trigger behavior. */
export class KuiPopover implements OnDestroy {
  /** Preferred side of the anchor. Auto-flips to fit in viewport. Defaults to `defaults.popover.placement`, then `bottom`. */
  readonly placement = input<KuiPopoverPlacement | undefined>();

  /** Alignment along the anchor edge. Defaults to `defaults.popover.align`, then `center`. */
  readonly align = input<KuiPopoverAlign | undefined>();

  /** Show the arrow caret pointing to the anchor. Defaults to `defaults.popover.arrow`, then `false`. */
  readonly arrow = input<boolean | undefined, unknown>(undefined, {
    transform: optionalBooleanAttribute,
  });

  /** `click` toggles on click and closes on outside click / ESC. `hover` opens on mouseenter and closes on mouseleave. Defaults to `defaults.popover.triggerType`, then `click`. */
  readonly triggerType = input<KuiPopoverTriggerType | undefined>();

  /**
   * Accessible name for the popover dialog panel. Defaults to the `popover.label` message;
   * override with content-specific text when possible.
   */
  readonly ariaLabel = input<string | undefined>();

  protected readonly messages = injectKuiMessages('popover');

  /** Delay before closing on mouseleave (ms). Allows mouse to travel from trigger to panel. */
  readonly hoverDelay = input<number | undefined, unknown>(undefined, {
    transform: hoverDelayAttribute,
  });

  /** Gap in px between anchor and panel (arrow adds extra offset automatically). */
  readonly offset = input<number | undefined, unknown>(undefined, {
    transform: popoverOffsetAttribute,
  });

  /** Trap focus inside the panel and auto-focus the first focusable element on open. */
  readonly trapFocus = input(false, { transform: booleanAttribute });

  /**
   * Whether the popover is open. Writing `true` opens it at its `[kuiPopoverFor]` trigger (the one used
   * last, or the first one), writing `false` closes it. Without a trigger use `openFor(element)`.
   */
  readonly open = model(false);

  /** Stable id used by trigger controls for `aria-controls`. */
  readonly panelId = kuiNextId('kui-popover');

  private readonly popoverDefaults = inject(KuiDefaults).get('popover');

  protected readonly effectiveArrow = computed(
    () => this.arrow() ?? this.popoverDefaults()?.arrow ?? false,
  );

  private readonly effectivePlacement = computed(
    () => this.placement() ?? this.popoverDefaults()?.placement ?? 'bottom',
  );
  private readonly effectiveAlign = computed(
    () => this.align() ?? this.popoverDefaults()?.align ?? 'center',
  );
  /** @internal Trigger type after local input and defaults, read by `kuiPopoverFor`. */
  readonly effectiveTriggerType = computed(
    () => this.triggerType() ?? this.popoverDefaults()?.triggerType ?? 'click',
  );
  /** @internal Hover close delay after local input and defaults, read by `kuiPopoverFor`. */
  readonly effectiveHoverDelay = computed(
    () => this.hoverDelay() ?? this.popoverDefaults()?.hoverDelay ?? 100,
  );
  private readonly effectiveOffset = computed(
    () => this.offset() ?? this.popoverDefaults()?.offset ?? 8,
  );

  protected readonly _side = signal<KuiPopoverPlacement>('bottom');
  protected readonly _align = signal<KuiPopoverAlign>('center');
  protected readonly _closing = signal(false);
  /** Whether the panel is too low for its content, which then scrolls. */
  protected readonly _scrolls = signal(false);

  /** @internal Horizontal move, in pixels, of a panel without a fitting alignment. */
  protected readonly _shift = signal(0);
  /** @internal Keeps the arrow at the trigger when the panel moved away from it, inside the panel. */
  protected readonly _arrowMargin = computed(() => {
    const shift = this._shift();
    return shift < 0
      ? `min(${-shift}px, 100% - var(--kui-popover-arrow-size, 10px) - 2 * var(--kui-space-3))`
      : null;
  });

  protected readonly _alignTransform = computed(() => {
    const side = this._side();
    const aln = this._align();
    const horiz = side === 'top' || side === 'bottom';
    const tx = horiz
      ? aln === 'center'
        ? 'translateX(-50%)'
        : aln === 'end'
          ? 'translateX(-100%)'
          : ''
      : side === 'left'
        ? 'translateX(-100%)'
        : '';
    const ty = !horiz
      ? aln === 'center'
        ? 'translateY(-50%)'
        : aln === 'end'
          ? 'translateY(-100%)'
          : ''
      : '';
    const shift = this._shift();
    return [tx, ty, shift ? `translateX(${shift}px)` : ''].filter(Boolean).join(' ') || null;
  });

  private readonly tplRef = viewChild.required<TemplateRef<void>>('tpl');
  private readonly overlay = inject(Overlay);
  private readonly vcr = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly viewportRuler = inject(ViewportRuler);

  private _overlayRef: OverlayRef | null = null;
  private _openSubs: { unsubscribe: () => void }[] = [];
  private _triggerEl: Element | null = null;
  private _wasOpen = false;
  private _lastAnchor: Element | null = null;
  private readonly _triggers = signal<readonly Element[]>([]);
  private _closeTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    finishKuiExit({
      isClosing: this._closing,
      element: () => this._overlayRef?.overlayElement.querySelector<HTMLElement>('.kui-popover'),
      finish: () => this._finishClose(),
    });
    // After render, because the panel template has to exist before it can be opened.
    afterRenderEffect(() => {
      const open = this.open();
      const triggers = this._triggers();
      untracked(() => this._followOpen(open, triggers));
    });
    this.destroyRef.onDestroy(() => {
      this._clearCloseTimer();
      this._cleanup();
      this._detach();
    });
  }

  /** Open the popover anchored to the given element. */
  openFor(anchor: Element): void {
    this._clearCloseTimer();
    if (this._overlayRef) {
      if (this._triggerEl === anchor && !this._closing()) return;
      this._cleanup();
      this._detach();
      this._closing.set(false);
    }
    this._triggerEl = anchor;
    this._lastAnchor = anchor;
    this._doOpen(anchor);
  }

  /** @internal Makes an element an anchor for `open`. Returns the function that removes it. */
  registerTrigger(trigger: Element): () => void {
    this._triggers.update((triggers) => [...triggers, trigger]);

    return () => this._triggers.update((triggers) => triggers.filter((item) => item !== trigger));
  }

  /** Toggle the popover for a trigger, reopening immediately if an exit animation is running. */
  toggleFor(anchor: Element): void {
    this.open() && !this._closing() ? this.close() : this.openFor(anchor);
  }

  /** Close the popover with exit animation. */
  close(): void {
    if (!this._overlayRef || this._closing()) return;
    this._clearCloseTimer();
    this._cleanup();
    this._closing.set(true);
  }

  /** Schedule close after `delay` ms (used by hover mode). */
  scheduleClose(delay: number): void {
    this._clearCloseTimer();
    this._closeTimer = setTimeout(() => {
      this._closeTimer = null;
      this.close();
    }, delay);
  }

  /** Cancel a pending scheduled close (used by hover mode when mouse enters panel). */
  cancelClose(): void {
    this._clearCloseTimer();
  }

  protected onPanelMouseEnter(): void {
    if (this.effectiveTriggerType() === 'hover') this.cancelClose();
  }

  protected onPanelMouseLeave(): void {
    if (this.effectiveTriggerType() === 'hover') this.scheduleClose(this.effectiveHoverDelay());
  }

  /** Brings the panel in line with a value of `open` that was written from outside. */
  private _followOpen(open: boolean, triggers: readonly Element[]): void {
    const reopens = open && this._closing() && !this._wasOpen;
    this._wasOpen = open;

    if (!open) {
      this.close();
    } else if (!this._overlayRef || reopens) {
      const last = this._lastAnchor;
      const anchor = last?.isConnected ? last : triggers[0];
      if (anchor) this.openFor(anchor);
    }
  }

  private _finishClose(): void {
    this._closing.set(false);
    this.open.set(false);
    const trigger = this._triggerEl;
    const active = this.document.activeElement;
    // Focus the user already moved elsewhere, for example with a click into a field, stays there.
    const focusIsFree =
      !active ||
      active === this.document.body ||
      active === trigger ||
      Boolean(this._overlayRef?.overlayElement.contains(active));
    this._triggerEl = null;
    this._detach();
    // Only restore focus for click/keyboard-opened popovers. A hover-triggered popover's
    // trigger listens for `focusin` to reopen on hover -- focusing it here would immediately
    // reopen the popover that just closed, permanently stuck open until the pointer leaves
    // and re-enters the trigger.
    if (focusIsFree && trigger instanceof HTMLElement && this.effectiveTriggerType() !== 'hover') {
      trigger.focus();
    }
  }

  private _doOpen(anchor: Element): void {
    const pref = this.effectivePlacement();
    const aln = this.effectiveAlign();
    const gap = this._gap();

    const posStrategy = createFloatingPositionStrategy(
      this.overlay,
      anchor,
      this._buildPositions(pref, aln, gap),
    );

    this._overlayRef = this.overlay.create({
      positionStrategy: posStrategy,
      scrollStrategy: this.overlay.scrollStrategies.noop(),
    });

    this._side.set(pref);
    this._align.set(aln);
    this._shift.set(0);

    this._overlayRef.attach(new TemplatePortal(this.tplRef(), this.vcr));
    this.open.set(true);
    // The panel can close before the effect sees this value; that is not a request to open it again.
    this._wasOpen = true;
    this._closing.set(false);

    const overlayEl = this._overlayRef.overlayElement;

    let place = `${pref} ${aln}`;
    /** Takes the preferred place, or the nearest one that is on the screen. */
    const choosePlace = (): boolean => {
      const wrapper = overlayEl.querySelector<HTMLElement>('.kui-popover')?.parentElement;
      // The transform knows no right-to-left layout yet.
      if (!wrapper || this._overlayRef?.getDirection() === 'rtl') return false;

      const next = placeFloatingPanel(wrapper, anchor, this.document.documentElement.clientWidth, {
        side: pref,
        align: aln,
        aligns: ['start', 'end', 'center'],
        gap,
      });
      this._shift.set(next.shift);
      if (place === `${next.side} ${next.align}`) return false;

      place = `${next.side} ${next.align}`;
      posStrategy.withPositions(this._buildPositions(next.side, next.align, gap));
      return true;
    };
    choosePlace();

    const reposition = (): void => {
      if (choosePlace()) posStrategy.apply();
      this._limitHeight();
    };

    const posSub = posStrategy.positionChanges.subscribe((change) => {
      const side = this._sideFromPair(change.connectionPair);
      const align = this._alignFromPair(change.connectionPair, side);
      this._side.set(side);
      this._align.set(align);
      this._limitHeight();
    });

    const resizeSub = observeViewportResize(this.viewportRuler, () => {
      posStrategy.apply();
      reposition();
    });
    const dismissSub = wireFloatingPanelDismissal(
      this.document,
      this._overlayRef,
      posStrategy,
      anchor,
      this._triggerEl,
      {
        outsideEventType: 'mousedown',
        panelSelector: '.kui-popover',
        onEscape: () => this.close(),
        onOutside: () => this.close(),
        onAnchorOffscreen: () => this.close(),
        onReposition: reposition,
        shouldIgnoreOutside: (target) =>
          target.closest(
            '.kui-color-input-popover, .kui-dropdown, .kui-menu, .kui-select, .kui-combobox, .kui-command-palette, .kui-popover',
          ) != null,
      },
    );

    this._openSubs = [posSub, resizeSub, dismissSub];

    if (this.trapFocus()) {
      setTimeout(() => {
        const content = overlayEl.querySelector<HTMLElement>('.kui-popover-scroll');
        const first = content?.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        first?.focus();
      }, 0);
    }
  }

  /**
   * Limits the panel to the free space and lets its content scroll when that is not enough. The first
   * call comes with the first position, so the side is chosen by the full height of the content.
   */
  private _limitHeight(): void {
    const panel = this._overlayRef?.overlayElement.querySelector<HTMLElement>('.kui-popover');
    const content = panel?.querySelector<HTMLElement>('.kui-popover-scroll');
    if (!panel || !content || !this._triggerEl) return;

    const { scrollTop } = content;
    const limit = Math.max(MIN_LIMITED_HEIGHT, this._freeHeight(this._triggerEl));
    panel.style.maxHeight = '';
    if (panel.getBoundingClientRect().height > limit) {
      panel.style.maxHeight = `${limit}px`;
      // With `box-sizing: content-box` the padding and the border come on top of `max-height`.
      const extra = Math.max(0, panel.getBoundingClientRect().height - limit);
      const room = `${limit - extra}px`;
      panel.style.maxHeight = `min(var(--kui-popover-max-height, ${room}), ${room})`;
    }

    // Only a scroll container counts its end padding as content, so measure it as one. The one pixel
    // allows for rounding.
    content.style.overflowY = 'auto';
    this._scrolls.set(content.scrollHeight > content.clientHeight + 1);
    content.style.overflowY = '';
    content.scrollTop = scrollTop;
  }

  /**
   * The room between the trigger and the edge of the screen on the side of the panel. It is measured at
   * the trigger, because a panel that is too high for its overlay pane stands beside its final place.
   */
  private _freeHeight(anchor: Element): number {
    const { top, bottom } = anchor.getBoundingClientRect();
    const height = this.document.documentElement.clientHeight;
    const side = this._side();
    const align = this._align();
    const center = (top + bottom) / 2;
    let room: number;

    if (side === 'top' || side === 'bottom') {
      room = (side === 'top' ? top : height - bottom) - this._gap() - VIEWPORT_MARGIN;
    } else if (align === 'center') {
      room = 2 * (Math.min(center, height - center) - VIEWPORT_MARGIN);
    } else {
      room = (align === 'end' ? bottom : height - top) - VIEWPORT_MARGIN;
    }

    return Math.floor(room);
  }

  /** Distance between the trigger and the panel. */
  private _gap(): number {
    return this.effectiveOffset() + (this.effectiveArrow() ? 6 : 0);
  }

  private _buildPositions(
    pref: KuiPopoverPlacement,
    aln: KuiPopoverAlign,
    gap: number,
  ): ConnectedPosition[] {
    const flip: Record<KuiPopoverPlacement, KuiPopoverPlacement> = {
      bottom: 'top',
      top: 'bottom',
      left: 'right',
      right: 'left',
    };
    return [this._makePosition(pref, aln, gap), this._makePosition(flip[pref], aln, gap)];
  }

  private _makePosition(
    side: KuiPopoverPlacement,
    aln: KuiPopoverAlign,
    gap: number,
  ): ConnectedPosition {
    const h = aln === 'start' ? 'start' : aln === 'end' ? 'end' : 'center'; // originX for top/bottom
    const v = aln === 'start' ? 'top' : aln === 'end' ? 'bottom' : 'center'; // originY for left/right

    // CDK 22: never use overlayX/Y 'center'/'end'; pane size=0 before paint gives wrong position.
    // Always 'start'; alignment compensated by _alignTransform on inner wrapper div.
    // offsetX/Y sign used to identify side in _sideFromPair (unambiguous).
    if (side === 'bottom')
      return { originX: h, originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: gap };
    if (side === 'top')
      return { originX: h, originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -gap };
    if (side === 'right')
      return { originX: 'end', originY: v, overlayX: 'start', overlayY: 'top', offsetX: gap };
    /* left */ return {
      originX: 'start',
      originY: v,
      overlayX: 'start',
      overlayY: 'top',
      offsetX: -gap,
    };
  }

  private _sideFromPair(pair: ConnectedPosition): KuiPopoverPlacement {
    // Side is encoded in offsetY vs offsetX sign (always set, never both)
    if (pair.offsetY != null) return pair.offsetY > 0 ? 'bottom' : 'top';
    return (pair.offsetX ?? 0) > 0 ? 'right' : 'left';
  }

  private _alignFromPair(pair: ConnectedPosition, side: KuiPopoverPlacement): KuiPopoverAlign {
    if (side === 'top' || side === 'bottom') {
      // originX encodes align (overlayX is always 'start')
      return pair.originX === 'start' ? 'start' : pair.originX === 'end' ? 'end' : 'center';
    }
    // originY encodes align (overlayY is always 'top')
    return pair.originY === 'top' ? 'start' : pair.originY === 'bottom' ? 'end' : 'center';
  }

  private _cleanup(): void {
    this._openSubs.forEach((s) => s.unsubscribe());
    this._openSubs = [];
  }

  private _detach(): void {
    this._overlayRef?.detach();
    this._overlayRef?.dispose();
    this._overlayRef = null;
  }

  private _clearCloseTimer(): void {
    if (this._closeTimer != null) {
      clearTimeout(this._closeTimer);
      this._closeTimer = null;
    }
  }

  ngOnDestroy(): void {
    this._clearCloseTimer();
    this._cleanup();
    this._detach();
  }
}
