import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductCard } from '@festival/shared/api/types';
import { LocalizedPipe } from '@festival/shared/i18n/formats';
import { KeycloakPages } from '@festival/shared/keycloak';
import { Session } from '@festival/shared/session/session';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroArrowRight, heroHeart } from '@ng-icons/heroicons/outline';
import { heroHeartSolid } from '@ng-icons/heroicons/solid';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiToasts } from '@vertyll/ui/toast';
import { FirstPicturePipe } from '../shared/picture';
import { Price } from './price';
import { Wishlist } from './wishlist';

/** A product in a list, which a signed-in person may like. */
@Component({
  selector: 'app-product-box',
  imports: [FirstPicturePipe, LocalizedPipe, NgIcon, Price, RouterLink, TranslatePipe, UiButton],
  viewProviders: [provideIcons({ heroArrowRight, heroHeart, heroHeartSolid })],
  templateUrl: './product-box.html',
  styleUrls: ['../shared/picture-link.css', './product-box.css'],
})
export class ProductBox {
  private readonly pages = inject(KeycloakPages);
  private readonly session = inject(Session);
  private readonly toasts = inject(UiToasts);
  private readonly translate = inject(TranslateService);
  private readonly wishlist = inject(Wishlist);

  readonly product = input.required<ProductCard>();

  protected readonly liked = computed(() => this.wishlist.productIds().has(this.product().id));

  protected toggleLiked(): void {
    if (!this.session.signedIn()) {
      this.toasts.show({
        text: this.translate.instant('page.productBox.loginRequired'),
        action: { label: this.translate.instant('page.productBox.login'), run: () => this.pages.signIn() },
      });
      return;
    }
    this.wishlist.toggle(this.product().id).subscribe({
      error: () => this.toasts.show({ text: this.translate.instant('page.productBox.wishlistFailed'), tone: 'danger' }),
    });
  }
}
