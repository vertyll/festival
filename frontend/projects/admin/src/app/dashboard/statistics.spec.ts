import { Order, OrderStatus } from '@festival/shared/api/types';
import { recentOrders, revenueOf } from './statistics';

const order = (createdAt: string, total: number, status: OrderStatus = 'PAID') =>
  ({ createdAt, total, status }) as Order;

describe('the orders of the last days', () => {
  const now = Date.parse('2027-07-10T12:00:00Z');
  const orders = [
    order('2027-07-10T08:00:00Z', 50),
    order('2027-07-08T08:00:00Z', 30),
    order('2027-07-10T09:00:00Z', 99, 'CANCELLED'),
  ];

  it('leave out the older and the cancelled ones', () => {
    expect(revenueOf(recentOrders(orders, 1, now))).toBe(50);
    expect(revenueOf(recentOrders(orders, 7, now))).toBe(80);
  });
});
