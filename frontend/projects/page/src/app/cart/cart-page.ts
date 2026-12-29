import { ViewportScroller } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API } from '@festival/shared/api/api';
import { Order, PlaceOrderRequest, SelectedOption } from '@festival/shared/api/order';
import { PageOf } from '@festival/shared/api/page-of';
import { ProductCard } from '@festival/shared/api/product';
import { fieldMessagesOf, Message } from '@festival/shared/errors/api-error';
import { Failure } from '@festival/shared/forms/failure';
import { FormErrors } from '@festival/shared/forms/form-errors';
import { Formats, SelectionPipe } from '@festival/shared/i18n/formats';
import { RichText } from '@festival/shared/i18n/rich-text';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { KeycloakPages } from '@festival/shared/keycloak';
import { Session } from '@festival/shared/session/session';
import { sumOf, times } from '@festival/shared/shop/money';
import { selectionOf } from '@festival/shared/shop/selection';
import { latest } from '@festival/shared/ui/latest';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroCreditCard, heroMinus, heroPlus } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiCard } from '@vertyll/ui/card';
import { UiDialogs } from '@vertyll/ui/dialog';
import { UiLink } from '@vertyll/ui/typography';
import { finalize } from 'rxjs';
import { Busy } from '../shared/busy';
import { FirstPicturePipe } from '../shared/picture';
import { showPictures } from '../shared/picture-dialog';
import { Price } from '../shop/price';
import { ShopSettings } from '../shop/shop-settings';
import { canIncrease, Cart, CartItem, keyOf } from './cart';
import { IDEMPOTENCY_KEY, OrderKey } from './order-key';
import { shippingForm, ShippingForm } from './shipping-form';

/** As many different products as an order can have. */
const MAX_PRODUCTS = 50;

/** What is in the cart, and beside it where it is to be sent. */
@Component({
  selector: 'app-cart-page',
  imports: [
    Busy,
    Failure,
    FirstPicturePipe,
    LoadFailure,
    NgIcon,
    Price,
    RichText,
    RouterLink,
    SelectionPipe,
    ShippingForm,
    TranslatePipe,
    UiButton,
    UiCard,
    UiLink,
  ],
  viewProviders: [provideIcons({ heroCreditCard, heroMinus, heroPlus })],
  templateUrl: './cart-page.html',
  styleUrl: './cart-page.css',
})
export class CartPage {
  private readonly dialogs = inject(UiDialogs);
  private readonly formats = inject(Formats);
  private readonly http = inject(HttpClient);
  private readonly scroller = inject(ViewportScroller);

  protected readonly cart = inject(Cart);
  protected readonly pages = inject(KeycloakPages);
  protected readonly session = inject(Session);
  protected readonly settings = inject(ShopSettings);

  private readonly ids = computed(() =>
    [...new Set(this.cart.items().map(item => item.productId))].sort((a, b) => a.localeCompare(b)).join(','),
  );
  protected readonly source = translatedResource<PageOf<ProductCard>>(() =>
    this.ids() ? { url: `${API}/products`, params: { ids: this.ids(), limit: MAX_PRODUCTS } } : undefined,
  );
  private readonly page = latest(this.source);

  /** The cart with its products; nothing until they are loaded. */
  protected readonly lines = computed(() => {
    const items = this.cart.items();
    const products = this.page()?.items;
    if (items.length && !products) {
      return undefined;
    }
    return items.flatMap(item => {
      const product = products?.find(({ id }) => id === item.productId);
      return product
        ? [
            {
              key: keyOf(item),
              item,
              product,
              price: times(product.price, item.quantity),
              selection: chosenOf(item, product),
              more: canIncrease(item),
            },
          ]
        : [];
    });
  });

  /** What the order comes to with its delivery; nothing until both are known. */
  protected readonly total = computed(() => {
    const [lines, settings] = [this.lines(), this.settings.current()];
    return lines && settings && sumOf([settings.shipping_price, ...lines.map(({ price }) => price)]);
  });

  protected readonly form = shippingForm();
  protected readonly errors = new FormErrors(this.form, 'shipping.');

  /** What is wrong with a product in the cart, as the back end says. */
  protected readonly itemFailure = signal<Message | undefined>(undefined);
  protected readonly placing = signal(false);
  private readonly orderKey = new OrderKey();
  private readonly placed = signal<Order | undefined>(undefined);

  /** What there is to pay for the order just placed. */
  protected readonly toPay = computed(() => {
    const order = this.placed();
    return order && this.formats.price(order.total);
  });

  constructor() {
    effect(() => this.dropMissing());
  }

  protected enlarge(name: string, pictures: readonly string[]): void {
    showPictures(this.dialogs, { name, pictures, index: 0 });
  }

  protected placeOrder(): void {
    this.itemFailure.set(undefined);
    if (!this.errors.begin()) {
      return;
    }
    const items = this.cart.items().map(({ productId, selectedOptions, quantity }) => ({
      product: { id: productId },
      selected_options: selectedOptions,
      quantity,
    }));
    const request: PlaceOrderRequest = { shipping: this.form.getRawValue(), items };
    this.placing.set(true);
    this.http
      .post<Order>(`${API}/orders`, request, { headers: { [IDEMPOTENCY_KEY]: this.orderKey.of(request) } })
      .pipe(finalize(() => this.placing.set(false)))
      .subscribe({
        next: order => {
          this.orderKey.forget();
          this.cart.clear();
          this.placed.set(order);
          this.scroller.scrollToPosition([0, 0]);
        },
        error: (error: unknown) => {
          this.errors.take(error);
          this.itemFailure.set(
            Object.entries(fieldMessagesOf(error)).find(([field]) => field.startsWith('items'))?.[1],
          );
        },
      });
  }

  private dropMissing(): void {
    if (this.source.hasValue()) {
      this.cart.retain(new Set(this.source.value().items.map(({ id }) => id)));
    }
  }
}

/** The names of what was chosen, in the language the products came in. */
function chosenOf({ selectedOptions }: CartItem, { options }: ProductCard): SelectedOption[] {
  return selectionOf(
    options,
    options.map(({ code }) => selectedOptions[code]),
  );
}
