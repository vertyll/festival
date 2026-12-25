import { Routes } from '@angular/router';
import { administratorGuard } from './access/administrator-guard';
import { Layout } from './layout/layout';

export const routes: Routes = [
  {
    path: '',
    component: Layout,
    children: [
      {
        path: 'terms',
        title: 'legal.termsOfUse.title',
        data: { document: 'termsOfUse' },
        loadComponent: () => import('./legal/legal-page').then(m => m.LegalPage),
      },
      {
        path: 'privacy',
        title: 'legal.privacyPolicy.title',
        data: { document: 'privacyPolicy' },
        loadComponent: () => import('./legal/legal-page').then(m => m.LegalPage),
      },
      {
        path: 'no-access',
        title: 'admin.access.title',
        loadComponent: () => import('./access/no-access').then(m => m.NoAccess),
      },
      {
        path: '',
        canActivateChild: [administratorGuard],
        children: [
          {
            path: '',
            pathMatch: 'full',
            title: 'admin.dashboard.title',
            loadComponent: () => import('./dashboard/dashboard-page').then(m => m.DashboardPage),
          },
          {
            path: 'artists',
            title: 'admin.artists.title',
            loadComponent: () => import('./artists/artists-page').then(m => m.ArtistsPage),
          },
          {
            path: 'artists/:id',
            title: 'admin.artists.title',
            loadComponent: () => import('./artists/artist-page').then(m => m.ArtistPage),
          },
          {
            path: 'stages',
            title: 'admin.stages.title',
            loadComponent: () => import('./stages/stages-page').then(m => m.StagesPage),
          },
          {
            path: 'stages/:id',
            title: 'admin.stages.title',
            loadComponent: () => import('./stages/stage-page').then(m => m.StagePage),
          },
          {
            path: 'news',
            title: 'admin.news.title',
            loadComponent: () => import('./news/news-page').then(m => m.NewsPage),
          },
          {
            path: 'news/:id',
            title: 'admin.news.title',
            loadComponent: () => import('./news/news-item-page').then(m => m.NewsItemPage),
          },
          {
            path: 'sponsors',
            title: 'admin.sponsors.title',
            loadComponent: () => import('./sponsors/sponsors-page').then(m => m.SponsorsPage),
          },
          {
            path: 'sponsors/:id',
            title: 'admin.sponsors.title',
            loadComponent: () => import('./sponsors/sponsor-page').then(m => m.SponsorPage),
          },
          {
            path: 'orders',
            title: 'admin.orders.title',
            loadComponent: () => import('./orders/orders-page').then(m => m.OrdersPage),
          },
          {
            path: 'products',
            title: 'admin.products.title',
            loadComponent: () => import('./products/products-page').then(m => m.ProductsPage),
          },
          {
            path: 'products/:id',
            title: 'admin.products.title',
            loadComponent: () => import('./products/product-page').then(m => m.ProductPage),
          },
          {
            path: 'categories',
            title: 'admin.categories.title',
            loadComponent: () => import('./categories/categories-page').then(m => m.CategoriesPage),
          },
          {
            path: 'categories/:id',
            title: 'admin.categories.title',
            loadComponent: () => import('./categories/category-page').then(m => m.CategoryPage),
          },
          {
            path: 'attributes',
            title: 'admin.attributes.title',
            loadComponent: () => import('./attributes/attributes-page').then(m => m.AttributesPage),
          },
          {
            path: 'attributes/:id',
            title: 'admin.attributes.title',
            loadComponent: () => import('./attributes/attribute-page').then(m => m.AttributePage),
          },
          {
            path: 'settings',
            title: 'admin.settings.title',
            loadComponent: () => import('./settings/settings-page').then(m => m.SettingsPage),
          },
          {
            path: 'translations',
            title: 'admin.translations.title',
            loadComponent: () => import('./translations/translations-page').then(m => m.TranslationsPage),
          },
        ],
      },
      {
        path: '**',
        title: 'common.notFound.title',
        loadComponent: () => import('@festival/shared/ui/not-found').then(m => m.NotFound),
      },
    ],
  },
];
