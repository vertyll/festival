import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { CountedPageOf } from '../api/page-of';
import { cursorPages } from './page-number';

const LIMIT = 10;
const LIST = 'https://app.example/api/people?limit=10';

function pageOf(links: { prev?: string; next?: string }, items = [1]): CountedPageOf<number> {
  const link = (cursor?: string): string | undefined => cursor && `${LIST}&cursor=${cursor}`;
  return {
    items,
    total: 85,
    self: LIST,
    first: LIST,
    prev: link(links.prev),
    next: link(links.next),
    last: link('end')!,
  };
}

describe('the page of a list the back end gives by pages', () => {
  const shown = signal<CountedPageOf<number> | undefined>(undefined);
  let pages: ReturnType<typeof cursorPages>;

  beforeEach(() => {
    shown.set(pageOf({ next: 'b' }));
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    pages = TestBed.runInInjectionContext(() => cursorPages(shown, () => LIMIT));
    TestBed.tick();
  });

  it('goes to the pages the links lead to', () => {
    expect(pages.page()).toBe(1);
    pages.set(2);
    expect(pages.params()).toEqual({ limit: LIMIT, cursor: 'b' });

    shown.set(pageOf({ prev: 'a', next: 'c' }));
    expect(pages.page()).toBe(2);
    pages.set(1);
    expect(pages.params()).toEqual({ limit: LIMIT });
  });

  it('leads from the page shown while another one loads', () => {
    pages.set(2);
    shown.set(pageOf({ prev: 'a', next: 'c' }));
    expect(pages.page()).toBe(2);

    pages.set(9);
    expect(pages.params()).toEqual({ limit: LIMIT, cursor: 'end' });
    expect(pages.page()).toBe(2);
    pages.set(pages.page() + 1);
    expect(pages.params()).toEqual({ limit: LIMIT, cursor: 'c' });
  });

  it('leaves a page whose entries are all gone', () => {
    shown.set(pageOf({ prev: 'end' }, []));
    TestBed.tick();

    expect(pages.params()).toEqual({ limit: LIMIT, cursor: 'end' });
  });
});
