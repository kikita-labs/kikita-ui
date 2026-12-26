import type {
  ConnectedPosition,
  ConnectionPositionPair,
  FlexibleConnectedPositionStrategyOrigin,
  Overlay,
  OverlayRef,
} from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import type { ComponentRef } from '@angular/core';

import type { KuiTooltipPlacement } from './kui-tooltip-placement.type';
import type { KuiTooltipContent } from './kui-tooltip-surface';
import { KuiTooltipSurface } from './kui-tooltip-surface';

/** Gap in px between the anchor and the tooltip when no offset is given. */
export const KUI_TOOLTIP_DEFAULT_OFFSET = 6;

interface KuiTooltipOverlayOptions {
  /**
   * CDK's `flexibleConnectedTo` accepts an `Element` (an `SVGElement`, e.g. a chart mark, works
   * natively) or a virtual `{x, y}` point in viewport coordinates -- the chart engine uses the
   * latter for a mouse-following tooltip (`KuiChartTooltipController.move`), since anchoring to a
   * mark's own element bounding box breaks down for large/non-convex shapes (a donut slice's arc
   * can have a bounding box whose center lands nowhere near the visible wedge -- see
   * `KuiDonutChart`'s doc on why marks-as-anchor doesn't generalize). See docs/chart.md for the interaction contract.
   */
  readonly anchor: FlexibleConnectedPositionStrategyOrigin;
  readonly id?: string;
  readonly overlay: Overlay;
  readonly placement: KuiTooltipPlacement;
  /** Gap in px between the anchor and the tooltip. Defaults to {@link KUI_TOOLTIP_DEFAULT_OFFSET}. */
  readonly offset?: number;
  readonly content: KuiTooltipContent;
  readonly touchEnabled?: boolean;
  /** Lets the pointer rest on the tooltip (WCAG 1.4.13). The surface then receives pointer events. */
  readonly hoverable?: boolean;
}

/** Handle for an internal CDK-backed Kikita tooltip surface. */
export interface KuiTooltipOverlayHandle {
  readonly overlayRef: OverlayRef;
  readonly tooltipEl: HTMLElement;
  updatePosition(): void;
  updateContent(content: KuiTooltipContent): void;
  /**
   * Repositions this same overlay against a different anchor without destroying and recreating
   * it -- `FlexibleConnectedPositionStrategy.setOrigin` is a public CDK API made exactly for this.
   * Used by the chart engine to move one shared tooltip between marks on hover/focus instead of
   * creating an overlay per mark (hundreds of marks would mean hundreds of overlays otherwise), and
   * (via a `{x, y}` virtual origin) to follow the pointer continuously on `pointermove`.
   */
  retarget(anchor: FlexibleConnectedPositionStrategyOrigin): void;
}

/** Creates a CDK overlay that renders a Kikita tooltip above other CDK popover surfaces. */
export function createKuiTooltipOverlay(
  options: KuiTooltipOverlayOptions,
): KuiTooltipOverlayHandle {
  const { anchor, id, overlay, placement, content, touchEnabled, hoverable } = options;
  const offset = options.offset ?? KUI_TOOLTIP_DEFAULT_OFFSET;
  const positionStrategy = overlay
    .position()
    .flexibleConnectedTo(anchor)
    .withPush(false)
    .withPositions(getTooltipPositions(placement, offset));
  const overlayRef = overlay.create({
    hasBackdrop: false,
    panelClass: 'kui-tooltip-pane',
    positionStrategy,
    scrollStrategy: overlay.scrollStrategies.reposition(),
  });
  const tooltipRef = overlayRef.attach(new ComponentPortal(KuiTooltipSurface));
  tooltipRef.setInput('tooltipId', id ?? null);
  tooltipRef.setInput('placement', placement);
  tooltipRef.setInput('content', content);
  tooltipRef.setInput('touchEnabled', touchEnabled ?? false);
  tooltipRef.setInput('hoverable', hoverable ?? false);
  tooltipRef.changeDetectorRef.detectChanges();
  // Completes when the overlay is disposed.
  positionStrategy.positionChanges.subscribe(({ connectionPair }) => {
    tooltipRef.setInput('placement', placementOf(connectionPair));
    tooltipRef.changeDetectorRef.detectChanges();
  });
  const tooltipEl = tooltipRef.location.nativeElement as HTMLElement;

  return {
    overlayRef,
    tooltipEl,
    updatePosition: () => overlayRef.updatePosition(),
    updateContent: (nextContent: KuiTooltipContent) => setTooltipContent(tooltipRef, nextContent),
    retarget: (nextAnchor: FlexibleConnectedPositionStrategyOrigin) => {
      positionStrategy.setOrigin(nextAnchor);
      overlayRef.updatePosition();
    },
  };
}

function setTooltipContent(
  componentRef: ComponentRef<KuiTooltipSurface>,
  content: KuiTooltipContent,
): void {
  componentRef.setInput('content', content);
  componentRef.changeDetectorRef.detectChanges();
}

const OPPOSITE: Record<KuiTooltipPlacement, KuiTooltipPlacement> = {
  top: 'bottom',
  bottom: 'top',
  left: 'right',
  right: 'left',
};

/** @internal The preferred position, then the opposite side for when the preferred one has no room. */
export function getTooltipPositions(
  placement: KuiTooltipPlacement,
  gap: number = KUI_TOOLTIP_DEFAULT_OFFSET,
): ConnectedPosition[] {
  return [getTooltipPosition(placement, gap), getTooltipPosition(OPPOSITE[placement], gap)];
}

function getTooltipPosition(placement: KuiTooltipPlacement, gap: number): ConnectedPosition {
  switch (placement) {
    case 'bottom':
      return {
        originX: 'center',
        originY: 'bottom',
        overlayX: 'center',
        overlayY: 'top',
        offsetY: gap,
      };
    case 'left':
      return {
        originX: 'start',
        originY: 'center',
        overlayX: 'end',
        overlayY: 'center',
        offsetX: -gap,
      };
    case 'right':
      return {
        originX: 'end',
        originY: 'center',
        overlayX: 'start',
        overlayY: 'center',
        offsetX: gap,
      };
    default:
      return {
        originX: 'center',
        originY: 'top',
        overlayX: 'center',
        overlayY: 'bottom',
        offsetY: -gap,
      };
  }
}

/** The side of the anchor a connected position puts the tooltip on. */
function placementOf({ originX, originY }: ConnectionPositionPair): KuiTooltipPlacement {
  if (originY !== 'center') return originY;

  return originX === 'start' ? 'left' : 'right';
}
