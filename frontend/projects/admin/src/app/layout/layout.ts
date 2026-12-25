import { Component, computed, inject, linkedSignal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Session } from '@festival/shared/session/session';
import { CookieBanner } from '@festival/shared/ui/cookie-banner';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  heroBuildingStorefront,
  heroChartBar,
  heroCog6Tooth,
  heroLanguage,
  heroMapPin,
  heroMegaphone,
  heroMusicalNote,
  heroPlus,
  heroRectangleStack,
  heroShoppingBag,
  heroShoppingCart,
  heroSun,
  heroSwatch,
  heroTag,
  heroTicket,
  heroUserGroup,
} from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiDivider } from '@vertyll/ui/divider';
import { UiNavBar, UiNavBarItem } from '@vertyll/ui/nav';
import { UiSideBar, UiSideBarHead, UiSideBarItem } from '@vertyll/ui/side-bar';
import { UiTabBar, UiTabBarItem, UiTabBarLevels } from '@vertyll/ui/tab-bar';
import { UiTopBar } from '@vertyll/ui/top-bar';
import { UiLink, UiText } from '@vertyll/ui/typography';
import { storedSignal } from '@vertyll/ui/utilities';
import { AccountMenu } from './account-menu';
import { LanguageMenu } from './language-menu';
import { moduleAt, NAV_MODULES, NavModule } from './navigation';
import { ThemeMenu } from './theme-menu';

/** What is around every page: the places an administrator may go at the side, or below on a phone. */
@Component({
  selector: 'app-layout',
  imports: [
    AccountMenu,
    LanguageMenu,
    CookieBanner,
    NgIcon,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    ThemeMenu,
    TranslatePipe,
    UiDivider,
    UiLink,
    UiNavBar,
    UiNavBarItem,
    UiSideBar,
    UiSideBarHead,
    UiSideBarItem,
    UiTabBar,
    UiTabBarItem,
    UiTabBarLevels,
    UiText,
    UiTopBar,
  ],
  viewProviders: [
    provideIcons({
      heroBuildingStorefront,
      heroChartBar,
      heroCog6Tooth,
      heroLanguage,
      heroMapPin,
      heroMegaphone,
      heroMusicalNote,
      heroPlus,
      heroRectangleStack,
      heroShoppingBag,
      heroShoppingCart,
      heroSun,
      heroSwatch,
      heroTag,
      heroTicket,
      heroUserGroup,
    }),
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  private readonly router = inject(Router);

  protected readonly session = inject(Session);

  protected readonly modules = computed(() => (this.session.administrator() ? NAV_MODULES : []));

  /** The module of the page that is open; a page outside of all of them, such as the terms, leaves the last one. */
  protected readonly module = linkedSignal<NavModule | undefined, NavModule | undefined>({
    source: () => moduleAt(this.modules(), this.router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? ''),
    computation: (found, before) => found ?? before?.value ?? this.modules()[0],
  });

  protected readonly year = new Date().getFullYear();
  protected readonly collapsed = storedSignal(
    'side_bar_collapsed',
    false,
    (value): value is boolean => typeof value === 'boolean',
  );

  /** How wide the side bar was dragged; none until it was. */
  protected readonly width = storedSignal<number | undefined>(
    'side_bar_width',
    undefined,
    (value): value is number | undefined => value === undefined || typeof value === 'number',
  );
}
