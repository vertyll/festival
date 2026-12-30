import { WritableSignal } from '@angular/core';
import { CountedPageOf } from '@festival/shared/api/page-of';
import { CursorPages, cursorPages, PageNumber, pageNumber } from '@festival/shared/ui/page-number';
import { storedSignal } from '@vertyll/ui/utilities';

/** How many rows a page of a list may have. */
export const PAGE_SIZES: readonly number[] = [5, 10, 20, 50, 100];

export interface PageQuery extends PageNumber {
  /** How many rows a page has. */
  readonly size: WritableSignal<number>;
}

/** The page of a list: its number is kept in the address, its size in the browser, the same for every list. */
export function pageQuery(): PageQuery {
  return { ...pageNumber(), size: pageSize() };
}

/**
 * The page of a list the back end gives by pages.
 *
 * @param shown - the page that is loaded, whose links lead to the others; none of a list that comes whole
 */
export function cursorQuery(shown: () => CountedPageOf<unknown> | undefined): CursorPages & PageQuery {
  const size = pageSize();
  return { ...cursorPages(shown, size), size };
}

function pageSize(): WritableSignal<number> {
  return storedSignal('page_size', 10, (value): value is number => PAGE_SIZES.includes(value as number));
}
