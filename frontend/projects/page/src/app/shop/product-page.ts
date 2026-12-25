import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Router } from '@angular/router';
import { API } from '@festival/shared/api/api';
import { ProductDetails, SelectedOptions } from '@festival/shared/api/types';
import { Messages } from '@festival/shared/errors/messages';
import { Formats, LocalizedPipe } from '@festival/shared/i18n/formats';
import { RichText } from '@festival/shared/i18n/rich-text';
import { PageTitle } from '@festival/shared/page-title';
import { selectionOf } from '@festival/shared/shop/selection';
import { Breadcrumb } from '@festival/shared/ui/breadcrumb';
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
  imports: [
    Breadcrumb,
    Busy,
    Gallery,
    LoadFailure,
    LocalizedPipe,
    NgIcon,
    Price,
    RichText,
    TranslatePipe,
    UiButton,
    UiCard,
  ],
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

  protected readonly source = httpResource<ProductDetails>(() => `${API}/products/${encodeURIComponent(this.id())}`);
  private readonly product = computed(() => (this.source.hasValue() ? this.source.value() : undefined));

  protected readonly name = computed(() => {
    const product = this.product();
    return product ? this.formats.localized(product.name) : '';
  });
  protected readonly category = computed(() => {
    const path = this.product()?.categoryPath ?? [];
    return path.length ? path.map(({ name }) => this.formats.localized(name)).join(' / ') : undefined;
  });

  /** The code of the value chosen of each option, by the code of the option. */
  protected readonly chosen = linkedSignal<ProductDetails | undefined, SelectedOptions>({
    source: this.product,
    computation: () => ({}),
  });
  protected readonly variant = computed(() => {
    const product = this.product();
    return product && selectedVariant(product, this.chosen());
  });

  /** How much there is of each variant, where the festival shows it. */
  protected readonly stocks = computed(() => {
    const { options = [], variants = [] } = this.product() ?? {};
    return options.length
      ? variants.flatMap(({ valueCodes, available, stock }) =>
          stock === null
            ? []
            : [{ variant: this.formats.selection(selectionOf(options, valueCodes)), available, stock }],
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

  protected addToCart(product: ProductDetails, valueCodes: readonly string[]): void {
    const refusal = this.cart.add({
      productId: product.id,
      selectedOptions: this.chosen(),
      selection: selectionOf(product.options, valueCodes),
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
