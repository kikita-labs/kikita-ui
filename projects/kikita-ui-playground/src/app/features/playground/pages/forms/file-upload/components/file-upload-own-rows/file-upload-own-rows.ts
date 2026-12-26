import { afterNextRender, Component, signal } from '@angular/core';

import { KuiButton, KuiFileUpload, KuiFileUploadItem, KuiInput, KuiLink } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';
import type { KuiUploadFile } from '@kikita-labs/ui';

import { createFileUploadDemoEntry } from '../../helpers';

/** Draws the file rows with a template: a link, a caption field, and own buttons. */
@Component({
  selector: 'app-file-upload-own-rows',
  imports: [
    KuiButton,
    KuiFileUpload,
    KuiFileUploadItem,
    KuiInput,
    KuiLink,
    PlaygroundExampleCard,
    TranslocoPipe,
  ],
  templateUrl: './file-upload-own-rows.html',
  styleUrl: './file-upload-own-rows.scss',
})
export class FileUploadOwnRows {
  protected readonly files = signal<readonly KuiUploadFile[]>([]);

  constructor() {
    afterNextRender(() => {
      this.files.set([
        createFileUploadDemoEntry('own-photo', 'team-photo.png', 'image/png', 5_400, 'success'),
        createFileUploadDemoEntry(
          'own-report',
          'quarterly-report-with-a-very-long-file-name.pdf',
          'application/pdf',
          4_800,
          'error',
        ),
      ]);
    });
  }

  protected onRetry(entry: KuiUploadFile): void {
    this.files.update((current) =>
      current.map((file) => (file.id === entry.id ? { ...file, status: 'success' } : file)),
    );
  }
}
