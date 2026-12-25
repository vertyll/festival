import { TestBed } from '@angular/core/testing';
import { LIMITS } from '@festival/shared/forms/limits';
import { Cart, CartEntry } from './cart';

const KEY = 'festival-cart-v2';

const shirt = (size: string, color = 'black'): CartEntry => ({
  productId: 'shirt',
  selectedOptions: { size, color },
  selection: [],
});
const mug: CartEntry = { productId: 'mug', selectedOptions: {}, selection: [] };

describe('Cart', () => {
  let cart: Cart;

  beforeEach(() => {
    localStorage.clear();
    cart = TestBed.inject(Cart);
  });

  it('counts the same product with the same options as one line', () => {
    cart.add(shirt('s'));
    cart.add({ ...shirt('s'), selectedOptions: { color: 'black', size: 's' } });
    cart.add(shirt('m'));

    expect(cart.items().map(({ quantity }) => quantity)).toEqual([2, 1]);
    expect(cart.count()).toBe(3);
  });

  it('drops a product with its last piece', () => {
    cart.add(mug);
    cart.remove({ ...mug, quantity: 1 });

    expect(cart.items()).toEqual([]);
  });

  it('refuses more pieces of one product than the back end takes', () => {
    for (let piece = 0; piece < LIMITS.quantity; piece++) {
      expect(cart.add(mug)).toBeUndefined();
    }

    expect(cart.add(mug)).toEqual({ code: 'validation.quantityTooLarge', args: { value: LIMITS.quantity } });
    expect(cart.count()).toBe(LIMITS.quantity);
  });

  it('refuses more products than the back end takes', () => {
    for (let line = 0; line < LIMITS.cartLines; line++) {
      cart.add({ ...mug, productId: `mug-${line}` });
    }

    expect(cart.add(mug)).toEqual({ code: 'validation.cartTooManyLines', args: { max: LIMITS.cartLines } });
  });

  it('keeps only what the shop still has', () => {
    cart.add(mug);
    cart.add(shirt('s'));
    cart.retain(new Set(['mug']));

    expect(cart.items().map(({ productId }) => productId)).toEqual(['mug']);
  });

  it('is kept in the browser', () => {
    cart.add(mug);
    TestBed.tick();

    expect(JSON.parse(localStorage.getItem(KEY) ?? '')).toEqual([{ ...mug, quantity: 1 }]);
  });

  it('follows another tab, and ignores what is not a cart', () => {
    const tell = (newValue: string) => window.dispatchEvent(new StorageEvent('storage', { key: KEY, newValue }));

    tell(JSON.stringify([{ ...mug, quantity: 4 }]));
    tell(JSON.stringify([{ quantity: 'many' }]));

    expect(cart.count()).toBe(4);
  });
});
