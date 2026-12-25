import { computed, signal } from '@angular/core';
import { pageOf } from './paged';

describe('pageOf', () => {
  const page = signal(1);
  const paging = { page, set: (to: number) => page.set(to), size: signal(2) };
  const rows = pageOf(
    computed(() => ['a', 'b', 'c']),
    paging,
  );

  it('is as many rows as a page has, and what is left on the last', () => {
    expect(rows()).toEqual(['a', 'b']);
    page.set(2);
    expect(rows()).toEqual(['c']);
  });

  it('is the last page once the one shown is gone', () => {
    page.set(9);
    expect(rows()).toEqual(['c']);
  });
});
