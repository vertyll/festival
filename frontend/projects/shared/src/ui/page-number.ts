import { computed, effect, linkedSignal, Signal, untracked } from '@angular/core';
import { querySignal } from '@vertyll/ui/router';
import { CountedPageOf } from '../api/page-of';

export interface PageNumber {
  /** The page shown, from 1. */
  readonly page: Signal<number>;
  readonly set: (page: number) => void;
}

/** The number of a list's page, kept in the address. */
export function pageNumber(): PageNumber {
  const query = querySignal('page', { isValid: value => /^[1-9]\d{0,6}$/.test(value) });
  return {
    page: computed(() => Number(query() || 1)),
    set: page => query.set(page === 1 ? '' : String(page)),
  };
}

export interface CursorPages extends PageNumber {
  /** How many pages the list has; none until it is loaded. */
  readonly count: Signal<number>;
  /** The page as the back end takes it. */
  readonly params: Signal<{ limit: number; cursor?: string }>;
}

/**
 * The page of a list the back end gives by pages. The address keeps the cursor from the link that led to it, which
 * says where it starts, and the number shown for it.
 *
 * @param shown - the page that is loaded, whose links lead to the others; none of a list that comes whole
 * @param limit - how many entries a page has
 */
export function cursorPages(shown: () => CountedPageOf<unknown> | undefined, limit: () => number): CursorPages {
  const { page: number, set: setNumber } = pageNumber();
  const cursor = querySignal('cursor');
  const count = computed(() => Math.ceil((shown()?.total ?? 0) / limit()));
  const last = computed(() => Math.max(1, count()));
  // The number belongs to the links: while another page loads, both stay those of the page shown, and lead from it. The
  // list may have changed since the number was counted, but its first and its last page are known by having no link.
  const numberOfShown = linkedSignal<CountedPageOf<unknown> | undefined, number | undefined>({
    source: shown,
    computation: links => {
      if (!links) {
        return undefined;
      }
      if (!links.prev) {
        return 1;
      }
      return links.next ? untracked(number) : untracked(last);
    },
  });
  const page = computed(() => {
    const shownNumber = numberOfShown();
    return shownNumber === undefined ? number() : Math.min(shownNumber, last());
  });
  const go = (to: number, link: string | undefined): void => {
    cursor.set(link ? cursorOf(link) : '');
    setNumber(to);
  };
  const leaveEmptyPage = (links: CountedPageOf<unknown> | undefined): void => {
    if (links?.items.length === 0 && links.prev) {
      go(last(), links.prev);
    }
  };
  // All that was on the page may be gone, such as after its last entry was deleted.
  effect(() => leaveEmptyPage(shown()));
  return {
    page,
    count,
    set: to => {
      const links = shown();
      if (to <= 1) {
        go(1, undefined);
      } else if (to === page() + 1) {
        go(to, links?.next);
      } else {
        go(to, to === page() - 1 ? links?.prev : links?.last);
      }
    },
    params: computed(() => ({ limit: limit(), ...(cursor() && { cursor: cursor() }) })),
  };
}

function cursorOf(link: string): string {
  return new URL(link).searchParams.get('cursor') ?? '';
}
