import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';
import { API } from '@festival/shared/api/api';
import { SelectedOptions } from '@festival/shared/api/order';
import { ProductDetails } from '@festival/shared/api/product';
import { Messages } from '@festival/shared/errors/messages';
import { Formats } from '@festival/shared/i18n/formats';
import { RichText } from '@festival/shared/i18n/rich-text';
import { translatedResource } from '@festival/shared/i18n/translated-resource';
import { PageTitle } from '@festival/shared/page-title';
import { selectionOf } from '@festival/shared/shop/selection';
import { Breadcrumb } from '@festival/shared/ui/breadcrumb';
import { latestOf } from '@festival/shared/ui/latest';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroShoppingBag } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiCard } from '@vertyll/ui/card';
import { UiToasts } from '@vertyll/ui/toast';
import { Cart } from '../cart/cart';
import { Busy } from '../shared/busy';
import { Gallery } from '../shared/gallery';
import { Price } from './price';
import { isSelectable, selectedVariant, toggled } from './variants';

/** A product, whose options are chosen here before it goes into the cart. */
@Component({
  selector: 'app-product-page',
  imports: [Breadcrumb, Busy, Gallery, LoadFailure, NgIcon, Price, RichText, TranslatePipe, UiButton, UiCard],
  viewProviders: [provideIcons({ heroShoppingBag })],
  templateUrl: './product-page.html',
  styleUrl: './product-page.css',
})
export class ProductPage {
  private readonly cart = inject(Cart);
  private readonly formats = inject(Formats);
  private readonly messages = inject(Messages);
  private readonly router = inject(Router);
  private readonly title = inject(PageTitle);
  private readonly toasts = inject(UiToasts);
  private readonly translate = inject(TranslateService);

  /** From the address. */
  readonly id = input.required<string>();

  protected readonly source = translatedResource<ProductDetails>(
    () => `${API}/products/${encodeURIComponent(this.id())}`,
  );
  protected readonly product = latestOf(this.source, this.id);

  protected readonly name = computed(() => this.product()?.name ?? '');
  protected readonly category = computed(() => {
    const path = this.product()?.category_path ?? [];
    return path.length ? path.map(({ name }) => name).join(' / ') : undefined;
  });

  /** The code of the value chosen of each option, by the code of the option. */
  protected readonly chosen = linkedSignal<ProductDetails | undefined, SelectedOptions>({
    source: this.product,
    // The same product in another language keeps what was chosen of it.
    computation: (product, previous) => (previous?.source?.id === product?.id ? previous?.value : undefined) ?? {},
  });
  protected readonly variant = computed(() => {
    const product = this.product();
    return product && selectedVariant(product, this.chosen());
  });

  /** How much there is of each variant, where the festival shows it. */
  protected readonly stocks = computed(() => {
    const { options = [], variants = [] } = this.product() ?? {};
    return options.length
      ? variants.flatMap(({ value_codes, available, stock }) =>
          stock === null
            ? []
            : [{ variant: this.formats.selection(selectionOf(options, value_codes)), available, stock }],
        )
      : [];
  });

  protected readonly isSelectable = isSelectable;

  constructor() {
    effect(() => this.title.show(this.name()));
  }

  protected toggle(option: string, value: string): void {
    this.chosen.update(chosen => toggled(chosen, option, value));
  }

  protected addToCart(product: ProductDetails): void {
    const refusal = this.cart.add({
      productId: product.id,
      selectedOptions: this.chosen(),
    });
    if (refusal) {
      this.toasts.show({ text: this.messages.textOf(refusal), tone: 'danger' });
      return;
    }
    this.toasts.show({
      text: this.translate.instant('page.product.added'),
      tone: 'success',
      action: {
        label: this.translate.instant('page.product.showCart'),
        run: () => void this.router.navigateByUrl('/cart'),
      },
      duration: 6000,
    });
  }
}
