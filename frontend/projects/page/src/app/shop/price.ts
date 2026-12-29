import { Component, input } from '@angular/core';
import { Money } from '@festival/shared/api/money';
import { PricePipe } from '@festival/shared/i18n/formats';

/** An amount with its currency, never broken between lines. */
@Component({
  selector: 'app-price',
  imports: [PricePipe],
  template: `{{ of() | price }}`,
  styles: `
    :host {
      white-space: nowrap;
    }
  `,
})
export class Price {
  readonly of = input.required<Money>();
}
