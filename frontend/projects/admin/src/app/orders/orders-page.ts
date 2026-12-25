import { Component, computed, inject } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { PageOf } from '@festival/shared/api/page-of';
import { Order, ORDER_STATUSES, OrderStatus } from '@festival/shared/api/types';
import { DateTextPipe, PricePipe, SelectionPipe } from '@festival/shared/i18n/formats';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { latest } from '@festival/shared/ui/latest';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { stayWithinPages } from '@festival/shared/ui/page-number';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowPath } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiBadge } from '@vertyll/ui/badge';
import { UiButton } from '@vertyll/ui/button';
import { UiEmptyState } from '@vertyll/ui/empty-state';
import { UiFilter, UiFilterBar } from '@vertyll/ui/filter';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiLoading } from '@vertyll/ui/loading';
import { queryListSignal, querySignal } from '@vertyll/ui/router';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { UiTable, UiTableBar, UiTableCell } from '@vertyll/ui/table';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { UiLink } from '@vertyll/ui/typography';
import { pageQuery } from '../shared/page-query';
import { Paginator } from '../shared/paginator';
import { RowsSkeleton } from '../shared/rows-skeleton';
import { SearchField } from '../shared/search-field';

const TONES = { AWAITING_PAYMENT: 'warning', PAID: 'success', CANCELLED: 'danger' } as const satisfies Record<
  OrderStatus,
  string
>;

/** What was ordered in the shop, by whom and where it goes, narrowed by the status and by the buyer. */
@Component({
  selector: 'app-orders-page',
  imports: [
    DateTextPipe,
    LoadFailure,
    NgIcon,
    Paginator,
    PricePipe,
    RowsSkeleton,
    SearchField,
    SelectionPipe,
    TranslatePipe,
    UiBadge,
    UiButton,
    UiEmptyState,
    UiFilter,
    UiFilterBar,
    UiLink,
    UiLoading,
    UiPageHeader,
    UiScrollArea,
    UiTable,
    UiTableBar,
    UiTableCell,
    UiTooltip,
  ],
  viewProviders: [provideIcons({ heroArrowPath })],
  templateUrl: './orders-page.html',
  styleUrl: './orders-page.css',
})
export class OrdersPage {
  private readonly translate = inject(TranslateService);

  protected readonly tones = TONES;
  protected readonly find = querySignal('find', { replaceUrl: true });
  protected readonly status = queryListSignal('status', {
    isValid: value => (ORDER_STATUSES as readonly string[]).includes(value),
  });
  protected readonly paging = pageQuery();
  protected readonly statusOptions = computed(() =>
    ORDER_STATUSES.map(status => ({
      value: status as string,
      label: this.translate.instant(`common.orderStatus.${status}`) as string,
    })),
  );

  protected readonly orders = translatedResource<PageOf<Order>>(() => ({
    url: `${API}/admin/orders`,
    params: {
      page: this.paging.page() - 1,
      size: this.paging.size(),
      ...(this.find().trim() && { term: this.find().trim() }),
      ...(this.status().length && { status: this.status().join(',') }),
    },
  }));
  protected readonly page = latest(this.orders);
  protected readonly narrowed = computed(() => !!this.find() || !!this.status().length);

  constructor() {
    stayWithinPages(this.paging, () => this.page()?.pagination.totalPages);
  }

  protected search(text: string): void {
    if (text !== this.find()) {
      this.find.set(text);
      this.paging.set(1);
    }
  }

  protected choose(status: readonly string[]): void {
    this.status.set(status);
    this.paging.set(1);
  }
}
