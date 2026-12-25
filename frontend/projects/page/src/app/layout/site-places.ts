/** A way into a page of the festival. */
export interface SitePlace {
  readonly path: string;
  readonly label: string;
  readonly icon?: string;
}

/** The parts of the festival, in the header and in the menu of a phone. */
export const SECTIONS: readonly SitePlace[] = [
  { path: '/lineup', label: 'page.nav.lineup' },
  { path: '/news', label: 'page.nav.news' },
  { path: '/products', label: 'page.nav.shop' },
  { path: '/sponsors', label: 'page.nav.sponsors' },
  { path: '/info', label: 'page.nav.info' },
];

export const SEARCH: SitePlace = { path: '/search', label: 'page.nav.search', icon: 'heroMagnifyingGlass' };
export const ACCOUNT: SitePlace = { path: '/account', label: 'page.nav.account', icon: 'heroUser' };
export const CART: SitePlace = { path: '/cart', label: 'page.nav.cart', icon: 'heroShoppingBag' };
