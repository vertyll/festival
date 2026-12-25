import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SelectedOption, SelectedOptions } from '@festival/shared/api/types';
import { Message } from '@festival/shared/errors/api-error';
import { LIMITS } from '@festival/shared/forms/limits';
import { storedSignal } from '@vertyll/ui/utilities';
import { filter, fromEvent } from 'rxjs';

/** A product with what was chosen of it. */
export interface CartEntry {
  readonly productId: string;
  readonly selectedOptions: SelectedOptions;
  /** The names of what was chosen, to show without asking the back end. */
  readonly selection: readonly SelectedOption[];
}

export interface CartItem extends CartEntry {
  readonly quantity: number;
}

const STORAGE_KEY = 'festival-cart-v2';

/** What a person means to buy, kept in the browser and the same in all of its tabs. */
@Injectable({ providedIn: 'root' })
export class Cart {
  private readonly stored = storedSignal<readonly CartItem[]>(STORAGE_KEY, [], areItems);

  readonly items = this.stored.asReadonly();
  readonly count = computed(() => this.stored().reduce((sum, { quantity }) => sum + quantity, 0));

  constructor() {
    const window = inject(DOCUMENT).defaultView;
    if (window) {
      fromEvent<StorageEvent>(window, 'storage')
        .pipe(
          filter(({ key }) => key === STORAGE_KEY),
          takeUntilDestroyed(),
        )
        .subscribe(({ newValue }) => this.takeFromAnotherTab(newValue));
    }
  }

  /** Puts one more in; when it cannot, says why. */
  add(entry: CartEntry): Message | undefined {
    const items = this.stored();
    const existing = items.find(item => keyOf(item) === keyOf(entry));
    if (!existing) {
      if (items.length >= LIMITS.cartLines) {
        return { code: 'validation.cartTooManyLines', args: { max: LIMITS.cartLines } };
      }
      this.stored.set([...items, { ...entry, quantity: 1 }]);
      return undefined;
    }
    if (!canIncrease(existing)) {
      return { code: 'validation.quantityTooLarge', args: { value: LIMITS.quantity } };
    }
    this.change(existing, 1);
    return undefined;
  }

  /** Takes one out, and with the last one the product. */
  remove(item: CartItem): void {
    this.change(item, -1);
  }

  clear(): void {
    this.stored.set([]);
  }

  /** Drops what the shop no longer has. */
  retain(productIds: ReadonlySet<string>): void {
    const items = this.stored();
    const kept = items.filter(({ productId }) => productIds.has(productId));
    if (kept.length !== items.length) {
      this.stored.set(kept);
    }
  }

  private change(changed: CartItem, by: number): void {
    this.stored.update(items =>
      items
        .map(item => (keyOf(item) === keyOf(changed) ? { ...item, quantity: item.quantity + by } : item))
        .filter(({ quantity }) => quantity > 0),
    );
  }

  private takeFromAnotherTab(value: string | null): void {
    const items: unknown = JSON.parse(value ?? '[]');
    if (areItems(items)) {
      this.stored.set(items);
    }
  }
}

/** The same for the same product with the same options, in whatever order they were chosen. */
export function keyOf({ productId, selectedOptions }: CartEntry): string {
  const options = Object.entries(selectedOptions).sort(([a], [b]) => a.localeCompare(b));
  return `${productId}:${JSON.stringify(options)}`;
}

export function canIncrease({ quantity }: CartItem): boolean {
  return quantity < LIMITS.quantity;
}

/** What is stored may be old, or changed by hand. */
function areItems(value: unknown): value is readonly CartItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (item: Partial<CartItem> | null) =>
        typeof item?.productId === 'string' &&
        typeof item.quantity === 'number' &&
        typeof item.selectedOptions === 'object' &&
        Array.isArray(item.selection),
    )
  );
}
