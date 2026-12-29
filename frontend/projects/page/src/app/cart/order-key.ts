import { PlaceOrderRequest } from '@festival/shared/api/order';

/** The header the back end reads the key of an order from. */
export const IDEMPOTENCY_KEY = 'Idempotency-Key';

/**
 * The key an order is sent under. The same order sent again, such as after an answer that never came, keeps its key, by
 * which the back end knows it from a new one; an order changed in any way gets another.
 */
export class OrderKey {
  private order = '';
  private key = '';

  of(request: PlaceOrderRequest): string {
    const order = JSON.stringify(request);
    if (order !== this.order) {
      this.order = order;
      this.key = crypto.randomUUID();
    }
    return this.key;
  }

  /** The next order is a new one, even of the same products. */
  forget(): void {
    this.order = '';
  }
}
