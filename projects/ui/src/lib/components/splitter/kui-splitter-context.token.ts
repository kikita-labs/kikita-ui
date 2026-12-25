import type { Signal } from '@angular/core';
import { InjectionToken } from '@angular/core';

import type { KuiSplitterMessages } from '../../i18n/kui-messages.interface';
import type { KuiSplitterOrientation } from './kui-splitter-orientation.type';
import type { KuiSplitterPane } from './kui-splitter-pane';

/** Which adjacent pane a gutter's one-touch collapse button controls, if any. */
export type KuiSplitterCollapseTarget = 'before' | 'after' | null;

/** Shared context injected by KuiSplitter into its internal gutter components. */
export interface KuiSplitterContext {
  readonly effectiveOrientation: Signal<KuiSplitterOrientation>;
  readonly disabled: Signal<boolean>;
  readonly panes: Signal<readonly KuiSplitterPane[]>;
  readonly sizes: Signal<readonly number[]>;
  readonly draggingIndex: Signal<number | null>;

  readonly messages: Signal<Partial<KuiSplitterMessages> | undefined>;
  sizeOf(paneIndex: number): number;
  minSizeOf(paneIndex: number): number;
  collapseTargetFor(gutterIndex: number): KuiSplitterCollapseTarget;
  isPaneCollapsed(paneIndex: number): boolean;

  onGutterPointerDown(gutterIndex: number, event: PointerEvent): void;
  onGutterPointerMove(gutterIndex: number, event: PointerEvent): void;
  onGutterPointerUp(gutterIndex: number): void;
  onGutterKeyDown(gutterIndex: number, event: KeyboardEvent): void;
  toggleCollapse(paneIndex: number): void;
}

/** Injection token used by internal gutter components to access their parent splitter state. */
export const KUI_SPLITTER_CONTEXT = new InjectionToken<KuiSplitterContext>('KuiSplitterContext');
