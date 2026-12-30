import { HttpClient } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { API } from '@festival/shared/api/api';
import { entriesOf } from '@festival/shared/api/entries-of';
import { Order } from '@festival/shared/api/order';
import { CountedPageOf, WITH_TOTAL } from '@festival/shared/api/page-of';
import { ProductCard } from '@festival/shared/api/product';
import { ErrorMessages } from '@festival/shared/errors/error-messages';
import { Failure } from '@festival/shared/forms/failure';
import { FormErrors } from '@festival/shared/forms/form-errors';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { KeycloakAccount, KeycloakPages } from '@festival/shared/keycloak';
import { Session } from '@festival/shared/session/session';
import { latest } from '@festival/shared/ui/latest';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { cursorPages } from '@festival/shared/ui/page-number';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiAvatar } from '@vertyll/ui/avatar';
import { UiButton } from '@vertyll/ui/button';
import { UiCard } from '@vertyll/ui/card';
import { UiTab, UiTabs } from '@vertyll/ui/tabs';
import { UiToasts } from '@vertyll/ui/toast';
import { finalize, of } from 'rxjs';
import { shippingForm, ShippingForm } from '../cart/shipping-form';
import { Busy } from '../shared/busy';
import { Grid } from '../shared/grid';
import { Pages } from '../shared/pages';
import { ProductBox } from '../shop/product-box';
import { Wishlist } from '../shop/wishlist';
import { OrderSummary } from './order-summary';

const ORDERS_ON_PAGE = 10;

/** A person's orders, liked products and address. Whoever is not signed in is taken to the sign-in, and back here. */
@Component({
  selector: 'app-account-page',
  imports: [
    Busy,
    Failure,
    Grid,
    LoadFailure,
    OrderSummary,
    Pages,
    ProductBox,
    ShippingForm,
    TranslatePipe,
    UiAvatar,
    UiButton,
    UiCard,
    UiTab,
    UiTabs,
  ],
  templateUrl: './account-page.html',
  styleUrl: './account-page.css',
})
export class AccountPage {
  private readonly http = inject(HttpClient);
  private readonly messages = inject(ErrorMessages);
  private readonly toasts = inject(UiToasts);
  private readonly translate = inject(TranslateService);
  private readonly wishlist = inject(Wishlist);

  protected readonly account = inject(KeycloakAccount);
  protected readonly session = inject(Session);

  protected readonly secondFactor = toSignal(this.session.signedIn() ? this.account.secondFactor() : of(null));

  protected readonly paging = cursorPages(
    () => this.placed(),
    () => ORDERS_ON_PAGE,
  );
  protected readonly orders = translatedResource<CountedPageOf<Order>>(() => {
    const url = this.ofAccount('orders');
    return url === undefined ? undefined : { url, headers: WITH_TOTAL, params: this.paging.params() };
  });
  protected readonly products = translatedResource<ProductCard[]>(() => this.ofAccount('wishlist'), {
    parse: entriesOf,
  });
  protected readonly placed = latest(this.orders);
  private readonly likedProducts = latest(this.products);

  /** Without those no longer liked, which leave the list at once. */
  protected readonly liked = computed(() =>
    this.likedProducts()?.filter(({ id }) => this.wishlist.productIds().has(id)),
  );

  protected readonly form = shippingForm();
  protected readonly errors = new FormErrors(this.form);
  protected readonly saving = signal(false);

  constructor() {
    if (!this.session.signedIn()) {
      inject(KeycloakPages).signIn('/account');
    }
  }

  protected signOut(): void {
    this.session.signOut().subscribe({ error: (error: unknown) => this.messages.show(error) });
  }

  protected saveAddress(): void {
    if (!this.errors.begin()) {
      return;
    }
    this.saving.set(true);
    this.http
      .put(`${API}/account/address`, this.form.getRawValue())
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => this.toasts.show({ text: this.translate.instant('page.account.saved'), tone: 'success' }),
        error: (error: unknown) => this.errors.take(error),
      });
  }

  private ofAccount(what: string): string | undefined {
    return this.session.signedIn() ? `${API}/account/${what}` : undefined;
  }
}
