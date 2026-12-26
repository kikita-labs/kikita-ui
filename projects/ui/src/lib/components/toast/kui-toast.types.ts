import type { Signal, TemplateRef } from '@angular/core';

import type { Observable } from 'rxjs';

import type { KuiIconGlyph } from '../icon/kui-icon-glyph.type';

/** Visual intent of a toast notification. */
export type KuiToastAppearance = 'neutral' | 'success' | 'warning' | 'danger' | 'info';

/** Position of the toast region within the viewport. */
export type KuiToastPosition =
  'top-start' | 'top-center' | 'top-end' | 'bottom-start' | 'bottom-center' | 'bottom-end';

/** Configuration for a single toast notification. */
export interface KuiToastConfig {
  /** Headline text. Required. */
  title: string;
  /** Optional supporting text below the title. */
  message?: string;
  /**
   * Content shown in place of `message`, for a link, a list or a value in bold. The title, the icon and
   * the buttons stay. The toast may outlive the component that declares the template.
   */
  template?: TemplateRef<KuiToastTemplateContext>;
  /** Visual intent — controls accent bar and icon colour. Defaults to `'neutral'`. */
  appearance?: KuiToastAppearance;
  /** Label for the inline action button. When set, clicking it emits on `KuiToastRef.action$`. */
  actionLabel?: string;
  /** Auto-dismiss delay in milliseconds. Defaults to `5000`. `Infinity` also keeps the toast open. */
  duration?: number;
  /** Keep the toast until the user closes it explicitly. Accepts a reactive signal. Defaults to `false`. */
  persistent?: boolean | Signal<boolean>;
  /**
   * Icon of this toast in place of the icon of its appearance. It also gives `neutral` an icon.
   * It is decorative, so the text has to carry the meaning. Hidden by `showIcon: false`.
   */
  icon?: KuiIconGlyph;
  /** Show the × close button. Defaults to `true`. */
  closable?: boolean;
  /** Show the icon. Neutral appearance has one only with `icon`. Defaults to `true`. */
  showIcon?: boolean;
  /** Show a progress bar that tracks time until auto-dismiss. Defaults to `false`. */
  showProgress?: boolean;
}

/** Context of the `template` of a {@link KuiToastConfig}. */
export interface KuiToastTemplateContext {
  /** Handle of the toast that shows the template, for example to close it from a link. */
  readonly $implicit: KuiToastRef;
}

/** Global defaults applied by {@link KuiToast.open} before per-call config is merged. */
export interface KuiToastOptions {
  /** Default position of the toast region. Defaults to `'bottom-center'`. */
  position?: KuiToastPosition;
  /** Default auto-dismiss delay in milliseconds. Defaults to `5000`. */
  duration?: number;
  /** Maximum simultaneously visible toasts before the oldest is evicted. Defaults to `3`. */
  maxVisible?: number;
  /** Default value for `showProgress`. Defaults to `false`. */
  showProgress?: boolean;
  /** Default value for `closable`. Defaults to `true`. */
  closable?: boolean;
  /** Default value for `showIcon`. Defaults to `true`. */
  showIcon?: boolean;
  /** Icon of the close button. Takes precedence over `defaults.icons.close`. */
  closeIcon?: KuiIconGlyph;
}

/** Handle returned by {@link KuiToast.open}. */
export interface KuiToastRef {
  /** Stable identifier for this toast within the owning toast service. */
  readonly id: number;
  /** Programmatically close this toast (triggers the exit animation). */
  close(): void;
  /** Update this toast and re-evaluate its auto-dismiss timer. */
  update(config: Partial<KuiToastConfig>): void;
  /** Emits once after the close animation finishes, then completes. */
  readonly closed$: Observable<void>;
  /**
   * Emits when the action button is clicked, then completes, and the toast closes. A handler that
   * calls `update()` right away keeps the toast open and `action$` active.
   */
  readonly action$: Observable<void>;
}
