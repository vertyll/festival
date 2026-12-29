import { NgTemplateOutlet } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { entriesOf } from '@festival/shared/api/entries-of';
import { OrderStatistics } from '@festival/shared/api/order';
import { Formats } from '@festival/shared/i18n/formats';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { TranslatePipe } from '@ngx-translate/core';
import { UiCard } from '@vertyll/ui/card';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiSkeleton } from '@vertyll/ui/skeleton';
import { UiStat } from '@vertyll/ui/stat';
import { UiHeading } from '@vertyll/ui/typography';

const PERIODS = [
  { key: 'today', days: 1 },
  { key: 'week', days: 7 },
  { key: 'month', days: 30 },
] as const;

/** How the shop is doing: the orders and what they brought, lately. */
@Component({
  selector: 'app-dashboard-page',
  imports: [LoadFailure, NgTemplateOutlet, TranslatePipe, UiCard, UiHeading, UiPageHeader, UiSkeleton, UiStat],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css',
})
export class DashboardPage {
  private readonly formats = inject(Formats);

  private readonly statistics = httpResource<OrderStatistics[]>(
    () => ({ url: `${API}/admin/orders/statistics`, params: { days: PERIODS.map(({ days }) => days).join(',') } }),
    { parse: entriesOf },
  );

  protected readonly periods = computed(() => {
    if (!this.statistics.hasValue()) {
      return undefined;
    }
    return this.statistics.value().map(({ days, count, revenue }) => ({
      key: PERIODS.find(period => period.days === days)?.key,
      days,
      count,
      orders: this.formats.number(count),
      revenue: this.formats.price(revenue),
    }));
  });
  protected readonly error = this.statistics.error;

  protected reload(): void {
    this.statistics.reload();
  }
}
