import { Component, computed, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

import { toSignal } from '@angular/core/rxjs-interop';

import { KuiPagination } from '@kikita-labs/ui';

import { PlaygroundExampleCard } from '@features/playground/components';
import { TranslocoPipe } from '@jsverse/transloco';

/** Keeps the page in the URL: the controls are links, and a plain click navigates in the app. */
@Component({
  selector: 'app-pagination-links',
  imports: [KuiPagination, PlaygroundExampleCard, TranslocoPipe],
  templateUrl: './pagination-links.html',
  styleUrl: './pagination-links.scss',
})
export class PaginationLinks {
  private readonly router = inject(Router);

  private readonly query = toSignal(inject(ActivatedRoute).queryParamMap);

  protected readonly page = computed(() => Number(this.query()?.get('page') ?? 1) || 1);

  protected readonly pageHref = (page: number): string => `/components/pagination?page=${page}`;

  protected openPage(page: number): void {
    void this.router.navigateByUrl(this.pageHref(page));
  }
}
