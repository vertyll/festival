/** A place of the panel, or something that can be begun there. */
export interface Place {
  readonly label: string;
  readonly icon: string;
  readonly path: string;
}

/** A part of the panel: its name stands in the top bar, and what is in it in the side bar. */
export interface NavModule {
  readonly label: string;
  readonly icon: string;
  readonly places: readonly Place[];
  /** What can be begun from anywhere in the module; a line parts it from the places. */
  readonly actions?: readonly Place[];
}

/** The navigation: the only place to change when a module, a place or an action comes or goes. */
export const NAV_MODULES: readonly NavModule[] = [
  {
    label: 'admin.nav.module.festival',
    icon: 'heroTicket',
    places: [
      { path: '/', label: 'admin.dashboard.title', icon: 'heroChartBar' },
      { path: '/artists', label: 'admin.artists.title', icon: 'heroMusicalNote' },
      { path: '/stages', label: 'admin.stages.title', icon: 'heroMapPin' },
      { path: '/news', label: 'admin.news.title', icon: 'heroMegaphone' },
      { path: '/sponsors', label: 'admin.sponsors.title', icon: 'heroUserGroup' },
    ],
    actions: [
      { path: '/artists/new', label: 'admin.artists.newTitle', icon: 'heroPlus' },
      { path: '/news/new', label: 'admin.news.newTitle', icon: 'heroPlus' },
    ],
  },
  {
    label: 'admin.nav.module.shop',
    icon: 'heroBuildingStorefront',
    places: [
      { path: '/orders', label: 'admin.orders.title', icon: 'heroShoppingCart' },
      { path: '/products', label: 'admin.products.title', icon: 'heroShoppingBag' },
      { path: '/categories', label: 'admin.categories.title', icon: 'heroTag' },
      { path: '/attributes', label: 'admin.attributes.title', icon: 'heroSwatch' },
      { path: '/settings', label: 'admin.settings.title', icon: 'heroCog6Tooth' },
    ],
    actions: [{ path: '/products/new', label: 'admin.products.newTitle', icon: 'heroPlus' }],
  },
  {
    label: 'admin.nav.module.texts',
    icon: 'heroRectangleStack',
    places: [{ path: '/translations', label: 'admin.translations.title', icon: 'heroLanguage' }],
  },
];

/** The module that a page belongs to, by its address. */
export function moduleAt(modules: readonly NavModule[], url: string): NavModule | undefined {
  const [path = ''] = url.split(/[?#]/);
  return modules.find(({ places }) =>
    places.some(place => path === place.path || (place.path !== '/' && path.startsWith(`${place.path}/`))),
  );
}
