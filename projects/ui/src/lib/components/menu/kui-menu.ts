import type { ConnectedPosition, OverlayRef } from '@angular/cdk/overlay';
import { Overlay } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { ViewportRuler } from '@angular/cdk/scrolling';
import { DOCUMENT } from '@angular/common';
import type { OnDestroy, TemplateRef } from '@angular/core';
import {
  afterRenderEffect,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  inject,
  input,
  model,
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
  clampPanelToAvailableSpace,
  createFloatingPositionStrategy,
  observeViewportResize,
  wireFloatingPanelDismissal,
} from '../../utils/kui-floating-panel.util';
import { kuiNextId } from '../../utils/kui-id.util';
import { optionalOverlayOffsetAttribute } from '../../utils/kui-input-transform.util';
import { KuiTypeahead } from '../../utils/kui-typeahead.util';
import type { KuiMenuAlign } from './kui-menu-align.type';
import { KuiMenuItem } from './kui-menu-item';
import type { KuiMenuPlacement } from './kui-menu-placement.type';

/**
 * Floating action menu rendered in an Angular CDK overlay.
 *
 * Pair with `[kuiMenuFor]` on a native trigger and use `button[kuiMenuItem]`
 * or `a[kuiMenuItem]` for action items.
 */
@Component({
  selector: 'kui-menu',
  exportAs: 'kuiMenu',
  templateUrl: './kui-menu.html',
  encapsulation: ViewEncapsulation.None,
})
export class KuiMenu implements OnDestroy {
  /** Accessible name for the menu panel. Defaults to the `menu.label` message. */
  readonly ariaLabel = input<string | undefined>();

  protected readonly messages = injectKuiMessages('menu');

  /**
   * Preferred side of the trigger the menu opens on. Auto-flips to the opposite side if there
   * isn't enough room. Defaults to `defaults.menu.placement`, then `bottom`.
   */
  readonly placement = input<KuiMenuPlacement | undefined>();

  /**
   * Alignment along the trigger edge. For `top`/`bottom` placement this is horizontal
   * (`start` = left-aligned, `end` = right-aligned); for `left`/`right` it's vertical
   * (`start` = top-aligned, `end` = bottom-aligned).
   */
  readonly menuAlign = input<KuiMenuAlign | undefined>();

  /** Gap in px between the trigger and menu panel. Defaults to `defaults.menu.offset`, then `4`. */
  readonly offset = input<number | undefined, unknown>(undefined, {
    transform: optionalOverlayOffsetAttribute,
  });

  /** Minimum panel width. Defaults to `defaults.menu.minWidth`, then none. */
  readonly minWidth = input<string | null | undefined>();

  /**
   * Whether the menu is open. Writing `true` opens it at its `[kuiMenuFor]` trigger (the one used last,
   * or the first one), writing `false` closes it. Without a trigger use `openFor(element)`.
   */
  readonly open = model(false);

  /** Whether the menu is currently open. The same signal as `open`. */
  readonly isOpen = this.open;

  private readonly menuDefaults = inject(KuiDefaults).get('menu');

  private readonly effectivePlacement = computed(
    () => this.placement() ?? this.menuDefaults()?.placement ?? 'bottom',
  );
  private readonly effectiveMenuAlign = computed(
    () => this.menuAlign() ?? this.menuDefaults()?.menuAlign ?? 'start',
  );
  private readonly effectiveOffset = computed(
    () => this.offset() ?? this.menuDefaults()?.offset ?? 4,
  );
  private readonly effectiveMinWidth = computed(() => {
    const local = this.minWidth();

    return local !== undefined ? local : (this.menuDefaults()?.minWidth ?? null);
  });

  /** Stable id used by trigger controls for `aria-controls`. */
  readonly panelId = kuiNextId('kui-menu');

  protected readonly isClosing = signal(false);
  /** @internal Open and not on its way out: the next press on the trigger closes the menu. */
  readonly closesOnToggle = computed(() => this.open() && !this.isClosing());
  /** @internal Actual rendered side, tracked separately from `placement` since it can flip. */
  protected readonly renderedSide = signal<KuiMenuPlacement>('bottom');
  /** @internal Actual rendered align, tracked separately from `menuAlign` for the same reason. */
  protected readonly renderedAlign = signal<KuiMenuAlign>('start');

  /** @internal Horizontal move, in pixels, of a panel without a fitting alignment. */
  protected readonly shift = signal(0);

  // Wrapper carries the alignment transform; kept separate from the animated `.kui-menu` div
  // so CDK-applied transforms on the overlay pane don't cancel the gap offset -- same reasoning
  // as kui-popover's identical split (see kui-popover.ts).
  protected readonly alignTransform = computed(() => {
    const side = this.renderedSide();
    const align = this.renderedAlign();
    const horizontal = side === 'top' || side === 'bottom';
    const tx = horizontal
      ? align === 'end'
        ? 'translateX(-100%)'
        : ''
      : side === 'left'
        ? 'translateX(-100%)'
        : '';
    const ty = !horizontal ? (align === 'end' ? 'translateY(-100%)' : '') : '';
    const shift = this.shift();
    return [tx, ty, shift ? `translateX(${shift}px)` : ''].filter(Boolean).join(' ') || null;
  });

  private readonly tplRef = viewChild.required<TemplateRef<void>>('menuTpl');
  private readonly items = contentChildren(KuiMenuItem, { descendants: true });
  private readonly overlay = inject(Overlay);
  private readonly vcr = inject(ViewContainerRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly viewportRuler = inject(ViewportRuler);

  private readonly typeahead = new KuiTypeahead();
  private overlayRef: OverlayRef | null = null;
  private triggerEl: HTMLElement | null = null;
  private openSubs: { unsubscribe: () => void }[] = [];
  private restoreFocusOnClose = true;
  private wasOpen = false;
  private readonly triggers = signal<readonly HTMLElement[]>([]);

  constructor() {
    finishKuiExit({
      isClosing: this.isClosing,
      element: () => this.overlayRef?.overlayElement.querySelector<HTMLElement>('.kui-menu'),
      finish: () => this.finishClose(),
    });
    // After render, because the panel template has to exist before it can be opened.
    afterRenderEffect(() => {
      const open = this.open();
      const triggers = this.triggers();
      untracked(() => this.followOpen(open, triggers));
    });
    this.destroyRef.onDestroy(() => this.cleanup());
  }

  /** @internal Makes an element an anchor for `open`. Returns the function that removes it. */
  registerTrigger(trigger: HTMLElement): () => void {
    this.triggers.update((triggers) => [...triggers, trigger]);

    return () => this.triggers.update((triggers) => triggers.filter((item) => item !== trigger));
  }

  /** Opens the menu for a trigger element. */
  openFor(anchor: HTMLElement, focus: 'first' | 'last' | 'none' = 'none'): void {
    if (this.overlayRef && !this.isClosing() && this.triggerEl === anchor) {
      if (focus === 'first') this.focusFirstItem();
      if (focus === 'last') this.focusLastItem();
      return;
    }

    if (this.overlayRef) {
      this.cleanup();
      this.detachOverlay();
      this.isClosing.set(false);
    }

    this.triggerEl = anchor;
    this.restoreFocusOnClose = true;
    this.doOpen(anchor);

    if (focus === 'first') this.focusFirstItem();
    if (focus === 'last') this.focusLastItem();
  }

  /** Toggles the menu for a trigger element. */
  toggleFor(anchor: HTMLElement): void {
    this.closesOnToggle() ? this.close() : this.openFor(anchor);
  }

  /** Closes the menu. */
  close(restoreFocus = true): void {
    if (!this.overlayRef) return;

    this.cleanup();
    this.restoreFocusOnClose = restoreFocus;
    this.isClosing.set(true);

    if (this.prefersReducedMotion()) this.finishClose();
  }

  protected onPanelClick(event: MouseEvent): void {
    const target = event.target as Element;
    const item = target.closest('.kui-menu-item:not(.kui-menu-item--disabled)');
    if (item) this.close();
  }

  protected onPanelKeydown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.focusAdjacent(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.focusAdjacent(-1);
        break;
      case 'Home':
        event.preventDefault();
        this.focusFirstItem();
        break;
      case 'End':
        event.preventDefault();
        this.focusLastItem();
        break;
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
      case 'Tab':
        // The menu renders at the end of the document. Starting from the trigger, the browser's own
        // Tab lands on the element next to it instead of leaving the page.
        this.triggerEl?.focus();
        this.close(false);
        break;
      default: {
        const items = this.focusableItems().map((item) => item.getElement());
        this.typeahead.match(event, items)?.focus();
      }
    }
  }

  /** Brings the panel in line with a value of `open` that was written from outside. */
  private followOpen(open: boolean, triggers: readonly HTMLElement[]): void {
    const reopens = open && this.isClosing() && !this.wasOpen;
    this.wasOpen = open;

    if (!open) {
      if (this.isClosing()) return;
      const active = this.document.activeElement;
      // Focus the user already moved elsewhere, for example into a field, stays there.
      this.close(
        !active ||
          active === this.document.body ||
          Boolean(this.overlayRef?.overlayElement.contains(active)),
      );
    } else if (!this.overlayRef || reopens) {
      const anchor = this.triggerEl?.isConnected ? this.triggerEl : triggers[0];
      if (anchor) this.openFor(anchor);
    }
  }

  private doOpen(anchor: HTMLElement): void {
    const gap = this.effectiveOffset();
    const pref = this.effectivePlacement();
    const align = this.effectiveMenuAlign();
    this.renderedSide.set(pref);
    this.renderedAlign.set(align);
    this.shift.set(0);

    const positionStrategy = createFloatingPositionStrategy(
      this.overlay,
      anchor,
      this.buildPositions(pref, align, gap),
    );

    this.overlayRef = this.overlay.create({
      minWidth: this.effectiveMinWidth() ?? undefined,
      positionStrategy,
      scrollStrategy: this.overlay.scrollStrategies.noop(),
    });

    this.overlayRef.attach(new TemplatePortal(this.tplRef(), this.vcr));

    const overlayEl = this.overlayRef.overlayElement;
    const clampPanel = (): void => {
      const panel = overlayEl.querySelector<HTMLElement>('.kui-menu');
      if (!panel) return;
      panel.style.maxHeight = 'calc(100vh - var(--kui-menu-viewport-margin, var(--kui-space-6)))';
      panel.style.minInlineSize = this.effectiveMinWidth() ?? '';
      clampPanelToAvailableSpace(panel, this.document.documentElement.clientHeight);
    };
    clampPanel();

    let place = `${pref} ${align}`;
    /** Takes the preferred place, or the nearest one that is on the screen. */
    const choosePlace = (): boolean => {
      const wrapper = overlayEl.querySelector<HTMLElement>('.kui-menu')?.parentElement;
      // The transform knows no right-to-left layout yet.
      if (!wrapper || this.overlayRef?.getDirection() === 'rtl') return false;

      const next = placeFloatingPanel(wrapper, anchor, this.document.documentElement.clientWidth, {
        side: pref,
        align,
        aligns: ['start', 'end'],
        gap,
      });
      this.shift.set(next.shift);
      if (place === `${next.side} ${next.align}`) return false;

      place = `${next.side} ${next.align}`;
      positionStrategy.withPositions(this.buildPositions(next.side, next.align, gap));
      return true;
    };
    choosePlace();

    const reposition = (): void => {
      if (choosePlace()) positionStrategy.apply();
      clampPanel();
    };

    const posSub = positionStrategy.positionChanges.subscribe((change) => {
      const side = this.sideFromPair(change.connectionPair);
      this.renderedSide.set(side);
      this.renderedAlign.set(this.alignFromPair(change.connectionPair, side));
      clampPanel();
    });

    const resizeSub = observeViewportResize(this.viewportRuler, () => {
      positionStrategy.apply();
      reposition();
    });

    const dismissSub = wireFloatingPanelDismissal(
      this.document,
      this.overlayRef,
      positionStrategy,
      anchor,
      this.triggerEl,
      {
        outsideEventType: 'mousedown',
        onEscape: () => this.close(),
        onOutside: () => this.close(false),
        onAnchorOffscreen: () => this.close(false),
        onReposition: reposition,
      },
    );

    this.openSubs = [posSub, resizeSub, dismissSub];

    this.isOpen.set(true);
    // The panel can close before the effect sees this value; that is not a request to open it again.
    this.wasOpen = true;
    this.isClosing.set(false);
  }

  /** Preferred position, then its opposite-side fallback -- same shape as `kui-popover`. */
  private buildPositions(
    pref: KuiMenuPlacement,
    align: KuiMenuAlign,
    gap: number,
  ): ConnectedPosition[] {
    const flip: Record<KuiMenuPlacement, KuiMenuPlacement> = {
      bottom: 'top',
      top: 'bottom',
      left: 'right',
      right: 'left',
    };
    return [this.makePosition(pref, align, gap), this.makePosition(flip[pref], align, gap)];
  }

  private makePosition(
    side: KuiMenuPlacement,
    align: KuiMenuAlign,
    gap: number,
  ): ConnectedPosition {
    const h = align === 'end' ? 'end' : 'start'; // originX for top/bottom
    const v = align === 'end' ? 'bottom' : 'top'; // originY for left/right

    // CDK 22: never use overlayX/Y 'center'/'end'; pane size is 0 before paint, giving the
    // wrong position. Always 'start'; alignment compensated by alignTransform on the wrapper.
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

  private sideFromPair(pair: ConnectedPosition): KuiMenuPlacement {
    // Side is encoded in offsetY vs offsetX sign (always set, never both).
    if (pair.offsetY != null) return pair.offsetY > 0 ? 'bottom' : 'top';
    return (pair.offsetX ?? 0) > 0 ? 'right' : 'left';
  }

  private alignFromPair(pair: ConnectedPosition, side: KuiMenuPlacement): KuiMenuAlign {
    if (side === 'top' || side === 'bottom') {
      return pair.originX === 'end' ? 'end' : 'start';
    }
    return pair.originY === 'bottom' ? 'end' : 'start';
  }

  private focusAdjacent(delta: 1 | -1): void {
    const items = this.focusableItems();
    if (!items.length) return;

    const active = this.document.activeElement;
    const index = items.findIndex((item) => item.getElement() === active);
    const nextIndex = index === -1 ? 0 : (index + delta + items.length) % items.length;
    items[nextIndex]?.focus();
  }

  private focusFirstItem(): void {
    this.focusableItems()[0]?.focus();
  }

  private focusLastItem(): void {
    const items = this.focusableItems();
    items[items.length - 1]?.focus();
  }

  private focusableItems(): readonly KuiMenuItem[] {
    return this.items().filter((item) => item.isFocusable());
  }

  private cleanup(): void {
    this.openSubs.forEach((s) => s.unsubscribe());
    this.openSubs = [];
  }

  private finishClose(): void {
    this.isClosing.set(false);
    this.isOpen.set(false);
    this.detachOverlay();
    if (this.restoreFocusOnClose) this.triggerEl?.focus();
    this.restoreFocusOnClose = true;
  }

  private prefersReducedMotion(): boolean {
    return (
      this.document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    );
  }

  private detachOverlay(): void {
    this.overlayRef?.detach();
    this.overlayRef?.dispose();
    this.overlayRef = null;
  }

  ngOnDestroy(): void {
    this.cleanup();
    this.detachOverlay();
  }
}
