import { Order } from '@festival/shared/api/types';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The orders of the last days, without those that were cancelled. */
export function recentOrders(orders: readonly Order[], days: number, now: number): Order[] {
  return orders.filter(
    ({ status, createdAt }) => status !== 'CANCELLED' && now - Date.parse(createdAt) < days * DAY_MS,
  );
}

export function revenueOf(orders: readonly Order[]): number {
  return orders.reduce((sum, { total }) => sum + total, 0);
}
