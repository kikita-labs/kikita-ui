import { Directive, inject, TemplateRef } from '@angular/core';

import type { KuiUploadFile } from './kui-upload-file.interface';

/** Template context exposed by `ng-template[kuiFileUploadItem]`. */
export interface KuiFileUploadItemContext {
  /** The file of the row, with its status and progress. */
  readonly $implicit: KuiUploadFile;

  /** Object URL of an image file, otherwise `null`. The component creates it and revokes it. */
  readonly previewUrl: string | null;

  /** Removes the file from the list, like the built-in button, and keeps the keyboard focus in the list. */
  readonly remove: () => void;

  /** Emits `(retry)` with the file, like the built-in action. */
  readonly retry: () => void;
}

/**
 * Marks an `<ng-template>` inside `kui-file-upload` that draws the content of every file row, for
 * example a download link or a caption field. The component keeps the row around it: its size, border,
 * focus, `Delete` and `Backspace` on the row itself, and the announcements of the list.
 *
 * @example
 * ```html
 * <kui-file-upload [(files)]="files">
 *   <ng-template kuiFileUploadItem let-file let-remove="remove">
 *     <a [href]="urlOf(file)">{{ file.name }}</a>
 *     <button kuiButton type="button" size="sm" shape="ghost" (click)="remove()">Remove</button>
 *   </ng-template>
 * </kui-file-upload>
 * ```
 */
@Directive({ selector: 'ng-template[kuiFileUploadItem]' })
export class KuiFileUploadItem {
  /** @internal Read by `kui-file-upload`. */
  readonly templateRef = inject<TemplateRef<KuiFileUploadItemContext>>(TemplateRef);

  /** Lets templates type-check `let-file` and the other variables against {@link KuiFileUploadItemContext}. */
  static ngTemplateContextGuard(
    _directive: KuiFileUploadItem,
    _context: unknown,
  ): _context is KuiFileUploadItemContext {
    return true;
  }
}
