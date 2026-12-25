import { Component, input } from '@angular/core';
import { Order } from '@festival/shared/api/types';
import { DateTextPipe, LocalizedPipe, PricePipe, SelectionPipe } from '@festival/shared/i18n/formats';
import { TranslatePipe } from '@ngx-translate/core';

/** One order: when it was placed, how it stands, where it goes and what is in it. */
@Component({
  selector: 'app-order-summary',
  imports: [DateTextPipe, LocalizedPipe, PricePipe, SelectionPipe, TranslatePipe],
  templateUrl: './order-summary.html',
  styleUrl: './order-summary.css',
})
export class OrderSummary {
  readonly order = input.required<Order>();
}
