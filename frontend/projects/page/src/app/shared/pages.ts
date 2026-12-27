import { ViewportScroller } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { CursorPages } from '@festival/shared/ui/page-number';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiPagination } from '@vertyll/ui/pagination';

/** The way between the pages of a list, once it has more than one; the next page is read from its top. */
@Component({
  selector: 'app-pages',
  imports: [TranslatePipe, UiPagination],
  template: `
    @if (paging().count() > 1) {
      <ui-pagination
        [label]="'common.pagination.label' | translate"
        [page]="paging().page()"
        [pageCount]="paging().count()"
        [pageText]="pageText"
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
  private readonly translate = inject(TranslateService);

  readonly paging = input.required<CursorPages>();

  protected readonly pageText = (page: number, pages: number): string =>
    this.translate.instant('common.pagination.page', { page, pages }) as string;

  protected show(page: number): void {
    this.paging().set(page);
    this.scroller.scrollToPosition([0, 0]);
  }
}
