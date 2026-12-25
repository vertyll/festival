import { TestBed } from '@angular/core/testing';
import { RichText, richSegments } from './rich-text';

describe('richSegments', () => {
  it('cuts a text at its tags', () => {
    expect(richSegments('Pay <b>10</b> now').map(({ tag, text }) => [tag, text])).toEqual([
      [null, 'Pay '],
      ['b', '10'],
      [null, ' now'],
    ]);
  });

  it('leaves any other markup as text', () => {
    expect(richSegments('<i>x</i> <b>y').map(({ tag }) => tag)).toEqual([null]);
  });
});

describe('RichText', () => {
  it('keeps the spaces between the parts', async () => {
    const fixture = TestBed.createComponent(RichText);
    fixture.componentRef.setInput('text', '4 - 7.07, <b>WARSAW</b> again');
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).textContent?.trim()).toBe('4 - 7.07, WARSAW again');
  });
});
