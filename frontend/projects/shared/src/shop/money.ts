import { Money } from '../api/money';

// Counted in hundredths, as whole numbers: a sum of fractions would drift, such as 0.1 + 0.2.

/** The money for as many as that. */
export function times({ amount, currency }: Money, quantity: number): Money {
  return { amount: (hundredthsOf(amount) * quantity) / 100, currency };
}

/** Money of one currency, together; nothing for none. */
export function sumOf([first, ...rest]: readonly Money[]): Money | undefined {
  return (
    first && {
      amount: rest.reduce((sum, { amount }) => sum + hundredthsOf(amount), hundredthsOf(first.amount)) / 100,
      currency: first.currency,
    }
  );
}

function hundredthsOf(amount: number): number {
  return Math.round(amount * 100);
}
