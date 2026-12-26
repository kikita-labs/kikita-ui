import { DOCUMENT, NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  booleanAttribute,
  Component,
  computed,
  contentChild,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  input,
  model,
  numberAttribute,
  output,
  signal,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';

import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import { KuiI18n } from '../../i18n/kui-i18n';
import type { KuiFileUploadMessages } from '../../i18n/kui-messages.interface';
import { KuiDefaults } from '../../providers/kui-defaults';
import { injectKuiRootSizeDefault } from '../../providers/kui-defaults.util';
import type { KuiSize } from '../../types';
import { kuiNextId } from '../../utils/kui-id.util';
import { KuiButton } from '../button';
import { KuiFieldAction } from '../field';
import { wireKuiFieldGroup } from '../field/kui-field-group-wiring.util';
import { KUI_FIELD } from '../field/kui-field-host.token';
import { injectKuiGlyph } from '../icon/inject-kui-glyph';
import {
  KUI_GLYPH_CHECK,
  KUI_GLYPH_CIRCLE_ALERT,
  KUI_GLYPH_CLOUD_UPLOAD,
  KUI_GLYPH_FILE,
  KUI_GLYPH_PLUS_MINI,
  KUI_GLYPH_X,
} from '../icon/kui-chrome-glyphs';
import { KuiGlyph } from '../icon/kui-glyph';
import { KuiLink } from '../link';
import { KuiProgress } from '../progress';
import { isFileAccepted, mayAcceptType } from './kui-file-accept.util';
import type { KuiFileRejection } from './kui-file-rejection.interface';
import { KuiFileUploadItem, type KuiFileUploadItemContext } from './kui-file-upload-item';
import type { KuiUploadFile, KuiUploadFileStatus } from './kui-upload-file.interface';

/** Visual layout of `kui-file-upload`. */
export type KuiFileUploadVariant = 'dropzone' | 'compact';

/** Selection behavior of `kui-file-upload`. `single` replaces the current file on re-selection. */
export type KuiFileUploadMode = 'single' | 'multiple';

/** Drag-over state of the `dropzone` variant's drop target. */
type KuiFileUploadDragState = 'none' | 'over' | 'invalid';

function positiveLimitAttribute(value: unknown): number | undefined {
  if (value == null || value === '') return undefined;

  const parsed = numberAttribute(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : undefined;
}

interface KuiFileKind {
  readonly label: string;
  readonly cat: 'pdf' | 'doc' | 'zip' | 'other';
}

function detectKind(name: string): KuiFileKind | null {
  const parts = name.split('.');
  if (parts.length < 2) return null;
  const ext = parts.pop()!.toLowerCase();
  if (ext === 'pdf') return { label: 'PDF', cat: 'pdf' };
  if (ext === 'doc' || ext === 'docx') return { label: 'DOC', cat: 'doc' };
  if (ext === 'zip' || ext === 'rar' || ext === '7z') return { label: 'ZIP', cat: 'zip' };
  return { label: ext.slice(0, 4).toUpperCase(), cat: 'other' };
}

/**
 * File picker with an optional drag-and-drop dropzone, a file list with per-item progress and
 * error state, and client-side `accept`/`maxSize`/`maxCount` validation.
 *
 * `kui-file-upload` is a controlled component: it never performs network transport itself. New
 * selections are appended to the two-way `files` model as `pending` (or `error`, when validation
 * fails). The consumer drives the actual upload by writing `uploading`/`success`/`error` and
 * `progress` back onto the same entries, and restarts a failed one in response to `(retry)`.
 *
 * @example
 * ```html
 * <kui-file-upload
 *   acceptLabel="PNG, JPG up to 10 MB"
 *   [accept]="['image/png', 'image/jpeg']"
 *   [maxSize]="10 * 1024 * 1024"
 *   [maxCount]="5"
 *   [(files)]="files"
 *   (retry)="onRetry($event)"
 * />
 * ```
 */
@Component({
  selector: 'kui-file-upload',
  templateUrl: './kui-file-upload.html',
  imports: [KuiButton, KuiFieldAction, KuiLink, KuiProgress, KuiGlyph, NgTemplateOutlet],
  host: {
    class: 'kui-file-upload',
    '[attr.role]': 'field ? "group" : null',
    '[attr.data-kui-size]': 'effectiveSize()',
    '[attr.data-kui-variant]': 'effectiveVariant()',
    '[attr.data-kui-disabled]': 'disabled() ? "" : null',
    '(dragover)': 'refuseDrag($event)',
    '(drop)': 'refuseDrag($event)',
  },
  encapsulation: ViewEncapsulation.None,
})
/** Provides a drag-and-drop file upload surface with native file input semantics. */
export class KuiFileUpload {
  protected readonly cloudUploadGlyph = KUI_GLYPH_CLOUD_UPLOAD;
  protected readonly plusGlyph = KUI_GLYPH_PLUS_MINI;
  protected readonly alertGlyph = KUI_GLYPH_CIRCLE_ALERT;
  protected readonly fileGlyph = KUI_GLYPH_FILE;

  protected readonly checkGlyph = injectKuiGlyph({ role: 'check', fallback: KUI_GLYPH_CHECK });

  protected readonly removeGlyph = injectKuiGlyph({
    role: 'remove',
    slot: () => this.fileUploadDefaults()?.removeIcon,
    fallback: KUI_GLYPH_X,
  });

  /**
   * Full drag-and-drop dropzone, or a compact button-only trigger. Defaults to
   * `defaults.fileUpload.variant`, then `dropzone`.
   */
  readonly variant = input<KuiFileUploadVariant | undefined>();

  /**
   * Whether re-selecting replaces the current file (`single`) or appends (`multiple`). Defaults to
   * `defaults.fileUpload.mode`, then `multiple`.
   */
  readonly mode = input<KuiFileUploadMode | undefined>();

  /**
   * Allowed files, by the rules of the native `accept` attribute: MIME types (`image/png`), type
   * wildcards (`image/*`) and extensions (`.pdf`). Omit to accept any file type.
   */
  readonly accept = input<readonly string[] | undefined>();

  /** Format/limit hint text rendered under the dropzone or compact trigger. */
  readonly acceptLabel = input<string | undefined>();

  /** Maximum file size in bytes. Omit for no size limit. */
  readonly maxSize = input<number | undefined, unknown>(undefined, {
    transform: positiveLimitAttribute,
  });

  /** Maximum number of files (`multiple` mode only). Omit for no count limit. */
  readonly maxCount = input<number | undefined, unknown>(undefined, {
    transform: positiveLimitAttribute,
  });

  /**
   * Row height and thumbnail size. Only `sm`/`md`/`lg` have dedicated styling. Defaults to
   * `defaults.fileUpload.size`, then the root size default, then `md`.
   */
  readonly size = input<KuiSize | undefined>();

  /** Disables the dropzone/trigger and stops it from reacting to drag/click/keyboard. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Controlled list of selected files with their status/progress. Supports two-way binding. */
  readonly files = model<readonly KuiUploadFile[]>([]);

  /** Emits the file entry when its retry action is activated. Does not change `files` itself. */
  readonly retry = output<KuiUploadFile>();

  /** Emits the files of one pick or drop that broke `accept`, `maxSize` or `maxCount`. */
  readonly rejected = output<readonly KuiFileRejection[]>();

  /** Per-instance text overrides; they win over the scoped and root messages. */
  readonly messages = input<Partial<KuiFileUploadMessages> | undefined>();

  private readonly i18n = inject(KuiI18n);

  protected readonly t = injectKuiMessages('fileUpload', () => this.messages());

  protected readonly dragState = signal<KuiFileUploadDragState>('none');
  private readonly formErrorMax = signal<number | null>(null);
  protected readonly formError = computed(() => {
    const max = this.formErrorMax();
    return max === null ? null : this.t().tooMany({ max });
  });
  protected readonly hasFiles = computed(() => this.files().length > 0);
  protected readonly effectiveSize = computed(
    () => this.size() ?? this.fileUploadDefaults()?.size ?? this.rootDefaultSize() ?? 'md',
  );

  protected readonly effectiveVariant = computed<KuiFileUploadVariant>(
    () => this.variant() ?? this.fileUploadDefaults()?.variant ?? 'dropzone',
  );

  protected readonly effectiveMode = computed<KuiFileUploadMode>(
    () => this.mode() ?? this.fileUploadDefaults()?.mode ?? 'multiple',
  );

  /** Contains the visible text word for word, so that voice control finds the dropzone by it. */
  protected readonly dropzoneAriaLabel = computed(() => {
    const t = this.t();
    const visible =
      this.dragState() === 'invalid'
        ? [t.invalidType]
        : [
            `${t.promptBefore}${t.promptAction}${t.promptAfter}`,
            this.hasFiles() ? '' : t.chooseFile,
          ];

    return [t.dropzoneLabel, ...visible, this.acceptLabel()].filter(Boolean).join(' ');
  });

  protected readonly acceptAttr = computed(() => this.accept()?.join(',') ?? null);

  protected readonly itemTemplate = contentChild(KuiFileUploadItem);

  /** Kept per file entry, so a context changes only when its entry does. */
  protected readonly itemContexts = computed(
    () => new Map(this.files().map((entry) => [entry, this.itemContext(entry)])),
  );

  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');
  private readonly trigger = viewChild<unknown, ElementRef<HTMLElement>>('trigger', {
    read: ElementRef,
  });
  private readonly fileItems = viewChildren<ElementRef<HTMLElement>>('fileItem');
  private readonly injector = inject(Injector);
  private readonly document = inject(DOCUMENT);
  private readonly fileUploadDefaults = inject(KuiDefaults).get('fileUpload');
  private readonly rootDefaultSize = injectKuiRootSizeDefault();
  private readonly instanceId = kuiNextId('kui-file-upload');
  private idSeq = 0;
  private dragCounter = 0;
  private readonly previewUrls = new Map<string, string>();

  /** The whole control is a named group inside a field; the trigger itself carries the hint. */
  protected readonly field = inject(KUI_FIELD, { optional: true, host: true });

  constructor() {
    wireKuiFieldGroup();
    inject(DestroyRef).onDestroy(() => {
      for (const url of this.previewUrls.values()) this.revokeUrl(url);
      this.previewUrls.clear();
    });
  }

  protected isImage(entry: KuiUploadFile): boolean {
    return entry.type.startsWith('image/');
  }

  protected kind(entry: KuiUploadFile): KuiFileKind | null {
    return detectKind(entry.name);
  }

  protected sizeLabel(entry: KuiUploadFile): string {
    return this.formatBytes(entry.size);
  }

  protected percentLabel(entry: KuiUploadFile): string {
    return this.i18n
      .numberFormat('percent', { style: 'percent', maximumFractionDigits: 0 })
      .format(this.progressPct(entry) / 100);
  }

  protected errorText(entry: KuiUploadFile): string | undefined {
    const maxSize = this.maxSize();

    if (entry.errorKind === 'type') return this.t().invalidType;
    if (entry.errorKind === 'size' && maxSize !== undefined) {
      return this.t().tooLarge({ max: this.formatBytes(maxSize) });
    }

    return entry.errorMsg;
  }

  private formatBytes(bytes: number): string {
    const megabytes = bytes >= 1_000_000;

    return this.i18n
      .numberFormat(megabytes ? 'megabyte' : 'kilobyte', {
        style: 'unit',
        unit: megabytes ? 'megabyte' : 'kilobyte',
        unitDisplay: 'short',
        maximumFractionDigits: megabytes ? 1 : 0,
        minimumFractionDigits: megabytes ? 1 : 0,
      })
      .format(megabytes ? bytes / 1_000_000 : bytes / 1_000);
  }

  protected progressPct(entry: KuiUploadFile): number {
    return Math.round(Math.max(0, Math.min(100, entry.progress ?? 0)));
  }

  protected previewUrl(entry: KuiUploadFile): string | null {
    if (!this.isImage(entry)) return null;

    let url = this.previewUrls.get(entry.id);
    if (!url && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
      url = URL.createObjectURL(entry.file);
      this.previewUrls.set(entry.id, url);
    }
    return url ?? null;
  }

  protected onZoneClick(): void {
    if (!this.disabled()) this.openPicker();
  }

  protected onTriggerClick(event: Event): void {
    event.stopPropagation();
    if (!this.disabled()) this.openPicker();
  }

  protected onZoneKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (!this.disabled()) this.openPicker();
  }

  protected onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.addFiles(input.files);
    input.value = '';
  }

  /**
   * A disabled zone takes no pointer events, so its drags land on the host. Without a cancelled
   * event the browser would leave the page and open the dropped file.
   */
  protected refuseDrag(event: DragEvent): void {
    if (!this.disabled()) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'none';
  }

  protected onDragEnter(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    this.dragCounter++;
    this.dragState.set(this.isDragValid(event) ? 'over' : 'invalid');
  }

  protected onDragOver(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
  }

  protected onDragLeave(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    this.dragCounter = Math.max(0, this.dragCounter - 1);
    if (this.dragCounter === 0) this.dragState.set('none');
  }

  protected onDrop(event: DragEvent): void {
    if (this.disabled()) return;
    event.preventDefault();
    this.dragCounter = 0;
    this.dragState.set('none');
    this.addFiles(event.dataTransfer?.files ?? null);
  }

  protected onItemKeydown(event: KeyboardEvent, entry: KuiUploadFile): void {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    // In a text field of the consumer's row these keys edit the text.
    if (this.itemTemplate() && event.target !== event.currentTarget) return;
    event.preventDefault();
    this.removeFile(entry);
  }

  protected removeFile(entry: KuiUploadFile): void {
    const index = this.files().findIndex((file) => file.id === entry.id);
    const hadFocus = this.fileItems()[index]?.nativeElement.contains(this.document.activeElement);
    const url = this.previewUrls.get(entry.id);
    if (url) {
      this.revokeUrl(url);
      this.previewUrls.delete(entry.id);
    }
    if (hadFocus) this.focusAfterRemoval(index);
    this.files.set(this.files().filter((f) => f.id !== entry.id));
    this.formErrorMax.set(null);
  }

  protected onRetryClick(entry: KuiUploadFile, event: Event): void {
    event.stopPropagation();
    this.retry.emit(entry);
  }

  private itemContext(entry: KuiUploadFile): KuiFileUploadItemContext {
    return {
      $implicit: entry,
      previewUrl: this.previewUrl(entry),
      remove: () => this.removeFile(entry),
      retry: () => this.retry.emit(entry),
    };
  }

  /** Removing the focused row would drop the keyboard focus to the page; keep it in the list. */
  private focusAfterRemoval(index: number): void {
    afterNextRender(
      () => {
        const items = this.fileItems();
        const target = items[Math.min(index, items.length - 1)] ?? this.trigger();
        target?.nativeElement.focus();
      },
      { injector: this.injector },
    );
  }

  private openPicker(): void {
    this.fileInput()?.nativeElement.click();
  }

  private revokeUrl(url: string): void {
    if (typeof URL !== 'undefined' && typeof URL.revokeObjectURL === 'function') {
      URL.revokeObjectURL(url);
    }
  }

  private isDragValid(event: DragEvent): boolean {
    const items = Array.from(event.dataTransfer?.items ?? []);

    return items.every((item) => item.kind !== 'file' || mayAcceptType(item.type, this.accept()));
  }

  private nextId(): string {
    return `${this.instanceId}-${this.idSeq++}`;
  }

  private buildEntry(file: File): KuiUploadFile {
    const maxSizeVal = this.maxSize();

    let status: KuiUploadFileStatus = 'pending';
    let errorMsg: string | undefined;
    let errorKind: KuiUploadFile['errorKind'];

    if (!isFileAccepted(file, this.accept())) {
      status = 'error';
      errorKind = 'type';
      errorMsg = this.t().invalidType;
    } else if (maxSizeVal !== undefined && file.size > maxSizeVal) {
      status = 'error';
      errorKind = 'size';
      errorMsg = this.t().tooLarge({ max: this.formatBytes(maxSizeVal) });
    }

    return {
      id: this.nextId(),
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      status,
      errorMsg,
      errorKind,
    };
  }

  private addFiles(fileList: FileList | null | undefined): void {
    const picked = fileList ? Array.from(fileList) : [];
    if (!picked.length) return;

    if (this.effectiveMode() === 'single') {
      this.formErrorMax.set(null);
      const entry = this.buildEntry(picked[0]);
      this.files.set([entry]);
      this.emitRejected([entry], picked.slice(1));
      return;
    }

    const maxCountVal = this.maxCount();
    const next = [...this.files()];
    const added: KuiUploadFile[] = [];
    let error: number | null = null;

    for (const file of picked) {
      if (maxCountVal !== undefined && next.length >= maxCountVal) {
        error = maxCountVal;
        break;
      }
      const entry = this.buildEntry(file);
      added.push(entry);
      next.push(entry);
    }

    this.formErrorMax.set(error);
    this.files.set(next);
    this.emitRejected(added, picked.slice(added.length));
  }

  private emitRejected(added: readonly KuiUploadFile[], left: readonly File[]): void {
    const rejections: KuiFileRejection[] = [
      ...added.flatMap(({ file, errorKind }) => (errorKind ? [{ file, reason: errorKind }] : [])),
      ...left.map((file) => ({ file, reason: 'count' as const })),
    ];

    if (rejections.length) this.rejected.emit(rejections);
  }
}
