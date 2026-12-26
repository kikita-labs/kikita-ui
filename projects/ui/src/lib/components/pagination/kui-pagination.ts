import type { Signal } from '@angular/core';
import {
  booleanAttribute,
  Component,
  computed,
  inject,
  input,
  model,
  ViewEncapsulation,
} from '@angular/core';

import { injectKuiMessages } from '../../i18n/inject-kui-messages';
import { KuiI18n } from '../../i18n/kui-i18n';
import type { KuiPaginationMessages } from '../../i18n/kui-messages.interface';
import { KuiDefaults } from '../../providers/kui-defaults';
import { injectKuiRootSizeDefault } from '../../providers/kui-defaults.util';
import type { KuiSize } from '../../types';
import { kuiNextId } from '../../utils/kui-id.util';
import {
  optionalNonNegativeIntegerAttribute,
  positiveIntegerAttribute,
} from '../../utils/kui-input-transform.util';
import { injectKuiKeepFocus } from '../../utils/kui-keep-focus.util';
import { KuiButton } from '../button';
import { KuiDropdown, KuiOption } from '../dropdown';
import { KuiField } from '../field';
import { injectKuiGlyph } from '../icon/inject-kui-glyph';
import {
  KUI_GLYPH_CHEVRON_LEFT,
  KUI_GLYPH_CHEVRON_RIGHT,
  KUI_GLYPH_CHEVRONS_LEFT,
  KUI_GLYPH_CHEVRONS_RIGHT,
} from '../icon/kui-chrome-glyphs';
import { KuiGlyph } from '../icon/kui-glyph';
import { KuiIconButton } from '../icon-button';
import { KuiSelect } from '../select';
import type { KuiPaginationVariant } from './kui-pagination-variant.type';

/** One rendered slot in the page-number row: either a page button or a static ellipsis. */
interface KuiPaginationPageItem {
  readonly key: string;
  readonly ellipsis: false;
  readonly page: number;
  /** URL of the page in link mode; `null` while the control is disabled. */
  readonly href: string | null;
  readonly label: string;
  readonly active: boolean;
  readonly shape: 'solid' | 'ghost';
  readonly appearance: 'primary' | undefined;
  readonly ariaLabel: string;
  readonly ariaCurrent: 'page' | null;
}

interface KuiPaginationEllipsisItem {
  readonly key: string;
  readonly ellipsis: true;
}

/** The target of First, Previous, Next or Last in link mode. */
interface KuiPaginationStep {
  readonly page: number;
  readonly href: string | null;
}

type KuiPaginationItem = KuiPaginationPageItem | KuiPaginationEllipsisItem;

/**
 * Page navigation with a page window, optional summary, and rows-per-page picker.
 * The consumer owns data slicing; currentPage and pageSize are two-way models.
 * Composes existing button, icon-button, and select primitives. The current page
 * has aria-current="page"; ellipses are noninteractive. Pagination is navigation
 * state, not a Signal Forms field. See docs/pagination.md.
 *
 * @example
 * ```html
 * <kui-pagination [totalPages]="12" [(currentPage)]="page" />
 * ```
 *
 * @example Page controls as links
 * ```html
 * <kui-pagination [totalPages]="12" [(currentPage)]="page" [pageHref]="pageUrl" />
 * ```
 *
 * @example Full variant with summary and rows-per-page
 * ```html
 * <kui-pagination
 *   variant="full"
 *   [totalPages]="totalPages"
 *   [totalItems]="totalItems"
 *   [(currentPage)]="page"
 *   [(pageSize)]="pageSize"
 * />
 * ```
 */
@Component({
  selector: 'kui-pagination',
  imports: [KuiButton, KuiIconButton, KuiSelect, KuiField, KuiDropdown, KuiOption, KuiGlyph],
  templateUrl: './kui-pagination.html',
  host: {
    class: 'kui-pagination',
    '[attr.data-kui-variant]': 'effectiveVariant()',
    '[attr.data-kui-size]': 'effectiveSize()',
  },
  encapsulation: ViewEncapsulation.None,
})
/** Page navigation for a long list/table. See the class-level example above. */
export class KuiPagination {
  protected readonly firstGlyph = injectKuiGlyph({
    role: 'first',
    slot: () => this.paginationDefaults()?.firstIcon,
    fallback: KUI_GLYPH_CHEVRONS_LEFT,
  });

  protected readonly previousGlyph = injectKuiGlyph({
    role: 'previous',
    slot: () => this.paginationDefaults()?.previousIcon,
    fallback: KUI_GLYPH_CHEVRON_LEFT,
  });

  protected readonly nextGlyph = injectKuiGlyph({
    role: 'next',
    slot: () => this.paginationDefaults()?.nextIcon,
    fallback: KUI_GLYPH_CHEVRON_RIGHT,
  });

  protected readonly lastGlyph = injectKuiGlyph({
    role: 'last',
    slot: () => this.paginationDefaults()?.lastIcon,
    fallback: KUI_GLYPH_CHEVRONS_RIGHT,
  });

  /**
   * Layout preset: `full` adds the summary and rows-per-page picker on top of `compact`;
   * `compact` is First/Prev/numbers+ellipsis/Next/Last; `simple` is only Prev/"Page X of Y"/Next,
   * for narrow layouts. Defaults to `compact`.
   */
  readonly variant = input<KuiPaginationVariant | undefined>();

  /** Control size, the same scale as `Button`/`IconButton`. Defaults to md. */
  readonly size = input<KuiSize | undefined>();

  /** Total number of pages. Required -- there is no reasonable default. */
  readonly totalPages = input.required<number, unknown>({ transform: positiveIntegerAttribute });

  /** Current page, 1-based. Two-way bindable via `[(currentPage)]`. Defaults to `1`. */
  readonly currentPage = model(1);

  /**
   * Returns the URL of a page. With it First, Previous, the page numbers, Next and Last are links, so
   * they can be crawled, copied and opened in a new tab. A plain click still only sets `currentPage`
   * and does not follow the link: navigate in `(currentPageChange)`. The browser handles a click with
   * Ctrl, Cmd, Shift or Alt and the middle button. Without it the controls are buttons.
   */
  readonly pageHref = input<((page: number) => string) | undefined>();

  /** How many page numbers to show beside the current page before an ellipsis appears. */
  readonly siblingCount = input<number | undefined, unknown>(undefined, {
    transform: optionalNonNegativeIntegerAttribute,
  });

  /** How many page numbers to always show at each edge before an ellipsis appears. */
  readonly boundaryCount = input<number | undefined, unknown>(undefined, {
    transform: optionalNonNegativeIntegerAttribute,
  });

  /** Rows shown per page. Only used by `variant="full"`. Two-way bindable. Defaults to `25`. */
  readonly pageSize = model(25);

  /** Choices offered by the rows-per-page picker. Only used by `variant="full"`. */
  readonly pageSizeOptions = input<readonly number[] | undefined>();

  /**
   * Total item count across every page, for the "Showing X-Y of Z" summary text. Only used by
   * `variant="full"`. Falls back to `totalPages * pageSize` when omitted.
   */
  readonly totalItems = input<number | undefined>();

  /** Disables every control. Defaults to `false`. */
  readonly disabled = input(false, { transform: booleanAttribute });

  /** Accessible name for the `nav` landmark. Defaults to the `pagination.label` message. */
  readonly ariaLabel = input<string | undefined>();

  /** Per-instance text overrides; they win over the scoped and root messages. */
  readonly messages = input<Partial<KuiPaginationMessages> | undefined>();

  private readonly i18n = inject(KuiI18n);

  protected readonly t = injectKuiMessages('pagination', () => this.messages());

  private readonly instanceId = kuiNextId('kui-pagination');

  private readonly rootDefaultSize = injectKuiRootSizeDefault();

  protected readonly effectiveSize = computed(() => this.size() ?? this.rootDefaultSize() ?? 'md');

  /** `currentPage()` clamped to `[1, totalPages()]`, defensive against an out-of-range binding. */
  protected readonly clampedCurrentPage = computed(() =>
    Math.min(Math.max(this.currentPage(), 1), Math.max(this.totalPages(), 1)),
  );

  private readonly paginationDefaults = inject(KuiDefaults).get('pagination');

  protected readonly effectiveVariant = computed(
    () => this.variant() ?? this.paginationDefaults()?.variant ?? 'compact',
  );
  private readonly effectiveSiblingCount = computed(
    () => this.siblingCount() ?? this.paginationDefaults()?.siblingCount ?? 1,
  );
  private readonly effectiveBoundaryCount = computed(
    () => this.boundaryCount() ?? this.paginationDefaults()?.boundaryCount ?? 1,
  );
  protected readonly effectivePageSizeOptions = computed(
    () => this.pageSizeOptions() ?? this.paginationDefaults()?.pageSizeOptions ?? [10, 25, 50, 100],
  );

  protected readonly showEnds = computed(() => this.effectiveVariant() !== 'simple');
  protected readonly showNumbers = computed(() => this.effectiveVariant() !== 'simple');
  protected readonly showSimple = computed(() => this.effectiveVariant() === 'simple');
  protected readonly showSummary = computed(() => this.effectiveVariant() === 'full');
  protected readonly showPageSize = computed(() => this.effectiveVariant() === 'full');

  protected readonly firstDisabled = computed(
    () => this.disabled() || this.clampedCurrentPage() <= 1,
  );
  protected readonly prevDisabled = this.firstDisabled;
  protected readonly lastDisabled = computed(
    () => this.disabled() || this.clampedCurrentPage() >= this.totalPages(),
  );
  protected readonly nextDisabled = this.lastDisabled;

  protected readonly firstLink = this.stepLink(() => 1, this.firstDisabled);
  protected readonly prevLink = this.stepLink(
    () => this.clampedCurrentPage() - 1,
    this.prevDisabled,
  );
  protected readonly nextLink = this.stepLink(
    () => this.clampedCurrentPage() + 1,
    this.nextDisabled,
  );
  protected readonly lastLink = this.stepLink(() => this.totalPages(), this.lastDisabled);

  protected readonly pages = computed<readonly KuiPaginationItem[]>(() => {
    const page = this.clampedCurrentPage();
    const raw = computePageWindow(
      page,
      this.totalPages(),
      this.effectiveSiblingCount(),
      this.effectiveBoundaryCount(),
    );

    return raw.map((it, i) => {
      if (it === 'ellipsis-start' || it === 'ellipsis-end') {
        return { key: `${this.instanceId}-${it}-${i}`, ellipsis: true };
      }

      const active = it === page;
      return {
        key: `${this.instanceId}-p${it}`,
        ellipsis: false,
        page: it,
        href: this.disabled() ? null : (this.pageHref()?.(it) ?? null),
        label: this.i18n.context().formatNumber(it),
        active,
        shape: active ? 'solid' : 'ghost',
        appearance: active ? 'primary' : undefined,
        ariaLabel: this.t().page({ page: it, current: active }),
        ariaCurrent: active ? 'page' : null,
      };
    });
  });

  protected readonly summaryText = computed(() => {
    const page = this.clampedCurrentPage();
    const pageSize = this.pageSize();
    const total = this.totalItems() ?? this.totalPages() * pageSize;
    const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, total);

    return this.t().summary({ start, end, total });
  });

  /** Next and Previous are disabled on the outer pages; the focus then moves to the current page. */
  private readonly keepFocus = injectKuiKeepFocus(
    ({ parentElement: nav }) =>
      nav?.querySelector<HTMLElement>('[aria-current="page"]') ??
      nav?.querySelector<HTMLElement>('button:not(:disabled), a[href]'),
  );

  /** Page and URL of a step control, or `undefined` without `pageHref`: the control is a button then. */
  private stepLink(
    page: () => number,
    disabled: Signal<boolean>,
  ): Signal<KuiPaginationStep | undefined> {
    return computed(() => {
      const pageHref = this.pageHref();
      if (!pageHref) return undefined;
      return { page: page(), href: disabled() ? null : pageHref(page()) };
    });
  }

  /** Handles a plain click on a link; any other click is left to the browser. */
  protected onLinkClick(event: MouseEvent, page: number): void {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();
    this.setPage(page);
  }

  protected setPage(page: number): void {
    const clamped = Math.min(Math.max(page, 1), this.totalPages());
    if (clamped === this.currentPage()) return;

    this.currentPage.set(clamped);
    this.keepFocus();
  }

  protected goFirst(): void {
    this.setPage(1);
  }

  protected goPrev(): void {
    this.setPage(this.clampedCurrentPage() - 1);
  }

  protected goNext(): void {
    this.setPage(this.clampedCurrentPage() + 1);
  }

  protected goLast(): void {
    this.setPage(this.totalPages());
  }

  /** Rows-per-page picker changed: applies the new size and resets to page 1, matching every
   *  researched kit's own Paginator behavior (a stale page offset into a resized list is wrong,
   *  not just visually different). */
  protected onPageSizeChange(value: unknown): void {
    const size = Number(value);
    if (!Number.isFinite(size) || size <= 0) return;

    this.pageSize.set(size);
    this.currentPage.set(1);
  }
}

/**
 * Builds the page window from `siblingCount` pages around the current page and
 * `boundaryCount` pages at each edge. Gaps become ellipsis slots only when they
 * conceal more than one page.
 */
function computePageWindow(
  page: number,
  count: number,
  siblingCount: number,
  boundaryCount: number,
): readonly (number | 'ellipsis-start' | 'ellipsis-end')[] {
  const range = (start: number, end: number): number[] => {
    const out: number[] = [];
    for (let i = start; i <= end; i++) out.push(i);
    return out;
  };

  const startPages = range(1, Math.min(boundaryCount, count));
  const endPages = range(Math.max(count - boundaryCount + 1, boundaryCount + 1), count);

  const siblingsStart = Math.max(
    Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2,
  );
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    count - boundaryCount - 1,
  );

  const items: (number | 'ellipsis-start' | 'ellipsis-end')[] = [...startPages];

  if (siblingsStart > boundaryCount + 2) {
    items.push('ellipsis-start');
  } else if (boundaryCount + 1 < count - boundaryCount) {
    items.push(boundaryCount + 1);
  }

  items.push(...range(siblingsStart, siblingsEnd));

  if (siblingsEnd < count - boundaryCount - 1) {
    items.push('ellipsis-end');
  } else if (count - boundaryCount > boundaryCount) {
    items.push(count - boundaryCount);
  }

  items.push(...endPages);

  const seen = new Set<number>();
  return items.filter((it) => {
    if (it === 'ellipsis-start' || it === 'ellipsis-end') return true;
    if (seen.has(it)) return false;
    seen.add(it);
    return true;
  });
}
