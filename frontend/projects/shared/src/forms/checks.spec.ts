import { atMost, decimalOf, email, localizedGroup, optionalLocalizedGroup, price, stock, webAddress } from './checks';

describe('checks', () => {
  it('take an amount with a comma or a point and at most two decimals', () => {
    expect(decimalOf(' 49,99 ')).toBe(49.99);
    expect(['49,99', '0.5', '39.99'].map(price)).toEqual([undefined, undefined, undefined]);
    expect(['', '0', '-1', '1.999', 'x'].map(text => price(text)?.code)).toEqual(Array(5).fill('validation.price'));
    expect(price('100000000')?.code).toBe('validation.tooLarge');
  });

  it('take a whole number of pieces', () => {
    expect(['0', '12'].map(stock)).toEqual([undefined, undefined]);
    expect(['', '1.5', '-1'].map(text => stock(text)?.code)).toEqual(Array(3).fill('validation.stock'));
  });

  it('know an email and an address of a site', () => {
    expect([email('ada@example.com'), email('ada@example')?.code]).toEqual([undefined, 'validation.email']);
    expect([webAddress('https://example.com'), webAddress('javascript:alert(1)')?.code]).toEqual([
      undefined,
      'validation.url',
    ]);
  });

  it('say how long a text may be', () => {
    expect(atMost(3)('abcd')).toEqual({ code: 'validation.tooLong', args: { max: 3 } });
  });
});

describe('a text in both languages', () => {
  it('is needed in each', () => {
    expect(localizedGroup(50, { pl: 'Scena', en: ' ' }).errors).toEqual({ en: { code: 'validation.required' } });
    expect(localizedGroup(50, { pl: 'Scena', en: 'Stage' }).valid).toBe(true);
  });

  it('may be left out in both, but not in one', () => {
    expect(optionalLocalizedGroup(50).valid).toBe(true);
    expect(optionalLocalizedGroup(50, { pl: 'Opis', en: '' }).valid).toBe(false);
  });
});
