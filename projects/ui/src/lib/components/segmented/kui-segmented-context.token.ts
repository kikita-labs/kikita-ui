import type { Signal } from '@angular/core';
import { InjectionToken } from '@angular/core';

/** Shared context injected by KuiSegmented into child segment directives. */
export interface KuiSegmentedContext {
  readonly selected: Signal<string>;
  readonly groupDisabled: Signal<boolean>;
  /** Element of the one segment in the tab order. */
  readonly tabStop: Signal<HTMLElement | undefined>;
  select(value: string): void;
}

/** Injection token used by `kuiSegment` to access its parent segmented control. */
export const KUI_SEGMENTED_CONTEXT = new InjectionToken<KuiSegmentedContext>('KuiSegmentedContext');
