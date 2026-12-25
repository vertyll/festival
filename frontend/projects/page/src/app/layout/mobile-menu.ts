import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroMagnifyingGlass, heroShoppingBag, heroUser } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiNavItem } from '@vertyll/ui/nav';
import { Cart } from '../cart/cart';
import { LanguageSwitch } from './language-switch';
import { ACCOUNT, CART, SEARCH, SECTIONS } from './site-places';

/** The ways into the pages on a phone, in a drawer. */
@Component({
  selector: 'app-mobile-menu',
  imports: [LanguageSwitch, NgIcon, RouterLink, RouterLinkActive, TranslatePipe, UiDialog, UiNavItem],
  viewProviders: [provideIcons({ heroMagnifyingGlass, heroShoppingBag, heroUser })],
  templateUrl: './mobile-menu.html',
  styleUrl: './mobile-menu.css',
})
export class MobileMenu {
  protected readonly cart = inject(Cart);

  protected readonly cartPath = CART.path;
  protected readonly places = [...SECTIONS, SEARCH, ACCOUNT, CART];
}
