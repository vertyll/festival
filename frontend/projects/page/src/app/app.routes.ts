import { Routes } from '@angular/router';
import { LegalDocument } from '@festival/shared/legal/legal-text';

function legal(path: string, document: LegalDocument): Routes[number] {
  return {
    path,
    title: `legal.${document}.title`,
    data: { document },
    loadComponent: () => import('./legal/legal-page').then(m => m.LegalPage),
  };
}

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'page.home.title',
    loadComponent: () => import('./home/home-page').then(m => m.HomePage),
  },
  {
    path: 'lineup',
    title: 'page.lineup.title',
    loadComponent: () => import('./lineup/lineup-page').then(m => m.LineupPage),
  },
  {
    path: 'artist/:id',
    title: 'page.lineup.title',
    loadComponent: () => import('./lineup/artist-page').then(m => m.ArtistPage),
  },
  {
    path: 'news',
    title: 'page.news.title',
    loadComponent: () => import('./news/news-list-page').then(m => m.NewsListPage),
  },
  {
    path: 'news/:id',
    title: 'page.news.title',
    loadComponent: () => import('./news/news-page').then(m => m.NewsPage),
  },
  {
    path: 'products',
    title: 'page.products.title',
    loadComponent: () => import('./shop/products-page').then(m => m.ProductsPage),
  },
  {
    path: 'product/:id',
    title: 'page.products.title',
    loadComponent: () => import('./shop/product-page').then(m => m.ProductPage),
  },
  {
    path: 'search',
    title: 'page.search.title',
    loadComponent: () => import('./shop/search-page').then(m => m.SearchPage),
  },
  {
    path: 'cart',
    title: 'page.cart.title',
    loadComponent: () => import('./cart/cart-page').then(m => m.CartPage),
  },
  {
    path: 'sponsors',
    title: 'page.sponsors.title',
    loadComponent: () => import('./sponsors/sponsors-page').then(m => m.SponsorsPage),
  },
  {
    path: 'info',
    title: 'page.info.title',
    loadComponent: () => import('./info/info-page').then(m => m.InfoPage),
  },
  {
    path: 'account',
    title: 'page.account.title',
    loadComponent: () => import('./account/account-page').then(m => m.AccountPage),
  },
  legal('privacypolicy', 'privacyPolicy'),
  legal('termsofuse', 'termsOfUse'),
  legal('regulations', 'regulations'),
  legal('bagpolicy', 'bagPolicy'),
  {
    path: '**',
    title: 'common.notFound.title',
    loadComponent: () => import('@festival/shared/ui/not-found').then(m => m.NotFound),
  },
];
