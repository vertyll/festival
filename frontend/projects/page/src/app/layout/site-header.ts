import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { RichText } from '@festival/shared/i18n/rich-text';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { heroBars3, heroMagnifyingGlass, heroShoppingBag, heroUser } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDialogs } from '@vertyll/ui/dialog';
import { UiNavBar, UiNavBarItem } from '@vertyll/ui/nav';
import { Cart } from '../cart/cart';
import { LanguageSwitch } from './language-switch';
import { MobileMenu } from './mobile-menu';
import { ACCOUNT, CART, SEARCH, SECTIONS } from './site-places';

/** The name, the time and the place of the festival, and the ways into its pages. */
@Component({
  selector: 'app-site-header',
  imports: [
    LanguageSwitch,
    NgIcon,
    RichText,
    RouterLink,
    RouterLinkActive,
    TranslatePipe,
    UiButton,
    UiNavBar,
    UiNavBarItem,
  ],
  viewProviders: [provideIcons({ heroBars3, heroMagnifyingGlass, heroShoppingBag, heroUser })],
  templateUrl: './site-header.html',
  styleUrl: './site-header.css',
})
export class SiteHeader {
  private readonly dialogs = inject(UiDialogs);

  protected readonly cart = inject(Cart);

  protected readonly sections = SECTIONS;
  protected readonly search = SEARCH;
  protected readonly account = ACCOUNT;
  protected readonly cartPlace = CART;

  protected openMenu(): void {
    this.dialogs.openDrawer(MobileMenu, { width: '300px' });
  }
}
