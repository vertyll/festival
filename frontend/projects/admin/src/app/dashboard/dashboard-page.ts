import { httpResource } from '@angular/common/http';
import { Component, computed, inject } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { entriesOf } from '@festival/shared/api/entries-of';
import { Order, ShopSettings } from '@festival/shared/api/types';
import { Formats } from '@festival/shared/i18n/formats';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { TranslatePipe } from '@ngx-translate/core';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiSkeleton } from '@vertyll/ui/skeleton';
import { UiStat } from '@vertyll/ui/stat';
import { UiHeading } from '@vertyll/ui/typography';
import { recentOrders, revenueOf } from './statistics';

const PERIODS = [
  { key: 'today', days: 1 },
  { key: 'week', days: 7 },
  { key: 'month', days: 30 },
] as const;

/** How the shop is doing: the orders and what they brought, lately. */
@Component({
  selector: 'app-dashboard-page',
  imports: [LoadFailure, TranslatePipe, UiHeading, UiPageHeader, UiSkeleton, UiStat],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css',
})
export class DashboardPage {
  private readonly formats = inject(Formats);

  protected readonly orders = httpResource<Order[]>(() => `${API}/admin/orders`, { parse: entriesOf });
  private readonly settings = httpResource<ShopSettings>(() => `${API}/admin/settings`);

  protected readonly periods = computed(() => {
    if (!this.orders.hasValue() || !this.settings.hasValue()) {
      return undefined;
    }
    const [all, { currency }, now] = [this.orders.value(), this.settings.value(), Date.now()];
    return PERIODS.map(({ key, days }) => {
      const orders = recentOrders(all, days, now);
      return {
        key,
        days,
        count: orders.length,
        orders: this.formats.number(orders.length),
        revenue: this.formats.price(revenueOf(orders), currency),
      };
    });
  });
  protected readonly error = computed(() => this.orders.error() ?? this.settings.error());

  protected reload(): void {
    this.orders.reload();
    this.settings.reload();
  }
}
