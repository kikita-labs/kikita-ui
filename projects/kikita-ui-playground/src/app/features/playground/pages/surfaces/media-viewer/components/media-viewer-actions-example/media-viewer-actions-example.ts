import type { TemplateRef } from '@angular/core';
import { Component, inject, signal, viewChild } from '@angular/core';

import { KuiButton, KuiIcon, KuiIconButton, kuiMediaViewer } from '@kikita-labs/ui';

import { MEDIA_VIEWER_GALLERY_SIZE } from '@features/playground/pages/surfaces/media-viewer/constants';
import { MediaViewerPhotos } from '@features/playground/pages/surfaces/media-viewer/services';
import { TranslocoPipe } from '@jsverse/transloco';
import type { KuiIconGlyph, KuiMediaViewerActionsContext } from '@kikita-labs/ui';

/** Puts an own button for the photo on screen into the Media Viewer toolbar. */
@Component({
  selector: 'app-media-viewer-actions-example',
  imports: [KuiButton, KuiIcon, KuiIconButton, TranslocoPipe],
  templateUrl: './media-viewer-actions-example.html',
  styleUrl: './media-viewer-actions-example.scss',
})
export class MediaViewerActionsExample {
  private readonly openViewer = kuiMediaViewer();
  private readonly photos = inject(MediaViewerPhotos);

  private readonly photoActions =
    viewChild.required<TemplateRef<KuiMediaViewerActionsContext>>('photoActions');

  protected readonly marked = signal<ReadonlySet<string | undefined>>(new Set());

  /** Lucide `star` (ISC). */
  protected readonly starGlyph: KuiIconGlyph = {
    node: [
      [
        'polygon',
        {
          points:
            '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2',
        },
      ],
    ],
  };

  protected open(): void {
    this.openViewer({
      items: this.photos.items(MEDIA_VIEWER_GALLERY_SIZE),
      actions: this.photoActions(),
    });
  }

  protected toggle(id: string | undefined): void {
    this.marked.update((marked) => {
      const next = new Set(marked);
      if (!next.delete(id)) next.add(id);

      return next;
    });
  }
}
