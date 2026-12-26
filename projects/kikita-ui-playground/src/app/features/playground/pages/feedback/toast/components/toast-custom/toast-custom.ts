import type { TemplateRef } from '@angular/core';
import { Component, inject, viewChild } from '@angular/core';

import { KuiButton, KuiLink, kuiToast } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import type { KuiIconGlyph, KuiToastTemplateContext } from '@kikita-labs/ui';

/** Opens a toast with a template in place of the message and toasts with their own icon. */
@Component({
  selector: 'app-toast-custom',
  imports: [KuiButton, KuiLink, PlaygroundExampleCard, TranslocoPipe],
  templateUrl: './toast-custom.html',
  styleUrl: './toast-custom.scss',
})
export class ToastCustom {
  private readonly toast = kuiToast();
  private readonly transloco = inject(TranslocoService);

  private readonly exported = viewChild.required<TemplateRef<KuiToastTemplateContext>>('exported');

  /** Lucide `archive` (ISC). */
  private readonly archiveGlyph: KuiIconGlyph = {
    node: [
      ['rect', { width: 20, height: 5, x: 2, y: 3, rx: 1 }],
      ['path', { d: 'M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8' }],
      ['path', { d: 'M10 12h4' }],
    ],
  };

  protected showTemplate(): void {
    this.toast.open({
      title: this.transloco.translate('toast.labels.templateTitle'),
      template: this.exported(),
      appearance: 'success',
      persistent: true,
    });
  }

  protected showIcon(): void {
    this.toast.open({
      title: this.transloco.translate('toast.labels.iconTitle'),
      icon: this.archiveGlyph,
      persistent: true,
    });
    this.toast.open({
      title: this.transloco.translate('toast.labels.iconDangerTitle'),
      appearance: 'danger',
      icon: this.archiveGlyph,
      persistent: true,
    });
  }
}
