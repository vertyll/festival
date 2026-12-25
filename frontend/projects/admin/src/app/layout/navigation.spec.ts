import { moduleAt, NAV_MODULES } from './navigation';

describe('moduleAt', () => {
  it('finds the module of a page and of the pages under it', () => {
    expect(moduleAt(NAV_MODULES, '/?login=failed')?.label).toBe('admin.nav.module.festival');
    expect(moduleAt(NAV_MODULES, '/products/new')?.label).toBe('admin.nav.module.shop');
  });

  it('finds none for a page outside of all of them', () => {
    expect(moduleAt(NAV_MODULES, '/terms')).toBeUndefined();
    expect(moduleAt(NAV_MODULES, '/products-of-old')).toBeUndefined();
  });
});
