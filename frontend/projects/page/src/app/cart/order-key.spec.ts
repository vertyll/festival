import { PlaceOrderRequest } from '@festival/shared/api/types';
import { OrderKey } from './order-key';

const orderOf = (quantity: number): PlaceOrderRequest => ({
  shipping: {
    first_name: 'Jan',
    last_name: 'Kowalski',
    email: 'jan@example.com',
    street: 'Długa 1',
    zip: '80-001',
    city: 'Gdańsk',
    country_code: 'PL',
  },
  items: [{ product: { id: 'mug' }, selected_options: {}, quantity }],
});

describe('OrderKey', () => {
  it('stays the same for the same order', () => {
    const key = new OrderKey();

    expect(key.of(orderOf(1))).toBe(key.of(orderOf(1)));
  });

  it('is another one for a changed order', () => {
    const key = new OrderKey();

    expect(key.of(orderOf(1))).not.toBe(key.of(orderOf(2)));
  });

  it('is another one once the order is placed', () => {
    const key = new OrderKey();
    const first = key.of(orderOf(1));
    key.forget();

    expect(key.of(orderOf(1))).not.toBe(first);
  });
});
