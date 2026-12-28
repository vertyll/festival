import { sumOf, times } from './money';

const zloty = (amount: number) => ({ amount, currency: 'PLN' });

describe('money', () => {
  it('is counted without drifting', () => {
    expect(times(zloty(19.99), 3)).toEqual(zloty(59.97));
    expect(sumOf([zloty(0.1), zloty(0.2)])).toEqual(zloty(0.3));
  });

  it('has no sum where there is none of it', () => {
    expect(sumOf([])).toBeUndefined();
  });
});
