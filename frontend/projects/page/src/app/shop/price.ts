import { Component, inject, input } from '@angular/core';
import { PricePipe } from '@festival/shared/i18n/formats';
import { UiSkeleton } from '@vertyll/ui/skeleton';
import { ShopSettings } from './shop-settings';

/** An amount in the currency of the shop, once it is known. */
@Component({
  selector: 'app-price',
  imports: [PricePipe, UiSkeleton],
  template: `
    @if (settings.current(); as settings) {
      {{ amount() | price: settings.currency }}
    } @else {
      <ui-skeleton />
    }
  `,
  styles: `
    :host {
      white-space: nowrap;
    }

    ui-skeleton {
      display: inline-block;
      width: 4em;
      vertical-align: middle;
    }
  `,
})
export class Price {
  protected readonly settings = inject(ShopSettings);

  readonly amount = input.required<number>();
}
