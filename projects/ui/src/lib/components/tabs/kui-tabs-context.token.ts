import type { Signal } from '@angular/core';
import { InjectionToken } from '@angular/core';

/** Shared context injected by KuiTabs into child tab and panel directives. */
export interface KuiTabsContext {
  readonly value: Signal<string>;
  readonly controlsPanels: Signal<boolean>;
  /** Element of the one tab in the tab order. */
  readonly tabStop: Signal<HTMLElement | undefined>;
  select(value: string): void;
  tabId(value: string): string;
  panelId(value: string): string;
}

/** Injection token used by tab and panel directives to access their parent tabs state. */
export const KUI_TABS_CONTEXT = new InjectionToken<KuiTabsContext>('KuiTabsContext');
