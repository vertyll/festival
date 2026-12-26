import { ViewportScroller } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { Pagination, pagesOf } from '@festival/shared/api/page-of';
import { PageNumber } from '@festival/shared/ui/page-number';
import { TranslatePipe } from '@ngx-translate/core';
import { UiPagination } from '@vertyll/ui/pagination';

/** The way between the pages of a list, once it has more than one; the next page is read from its top. */
@Component({
  selector: 'app-pages',
  imports: [TranslatePipe, UiPagination],
  template: `
    @if (count() > 1) {
      <ui-pagination
        [label]="'common.pagination.label' | translate"
        [page]="paging().page()"
        [pageCount]="count()"
        (pageChange)="show($event)"
      />
    }
  `,
  styles: `
    ui-pagination {
      display: flex;
      justify-content: center;
      margin-top: 2.5rem;
    }
  `,
})
export class Pages {
  private readonly scroller = inject(ViewportScroller);

  readonly paging = input.required<PageNumber>();
  readonly pagination = input.required<Pagination | undefined>();

  protected readonly count = computed(() => {
    const pagination = this.pagination();
    return pagination ? pagesOf(pagination) : 0;
  });

  protected show(page: number): void {
    this.paging().set(page);
    this.scroller.scrollToPosition([0, 0]);
  }
}
