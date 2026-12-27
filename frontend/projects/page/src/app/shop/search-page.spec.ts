import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { LOGIN_CLIENT } from '@festival/shared/keycloak';
import { uiTexts } from '@festival/shared/ui-texts';
import { provideTranslateService } from '@ngx-translate/core';
import { SearchPage } from './search-page';

describe('SearchPage', () => {
  async function open(url: string) {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService(),
        uiTexts,
        { provide: LOGIN_CLIENT, useValue: 'page' },
        provideRouter([{ path: 'search', component: SearchPage }]),
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const harness = await RouterTestingHarness.create(url);
    const input = harness.routeNativeElement!.querySelector('input')!;
    /** What the products are asked for with now. */
    const asked = async () => {
      const { request } = await vi.waitFor(() => http.expectOne(({ url: address }) => address.endsWith('/products')));
      return Object.fromEntries(request.params.keys().map(key => [key, request.params.get(key)]));
    };
    return { asked, input };
  }

  it('looks for the word it was opened with, and keeps it in the address', async () => {
    const { asked, input } = await open('/search?term=kubek&page=2&cursor=second');

    expect(await asked()).toMatchObject({ q: 'kubek', cursor: 'second', limit: '24' });
    expect(input.value).toBe('kubek');
    // Longer than the rest after which what is typed goes to the address.
    await new Promise(resolve => setTimeout(resolve, 700));
    expect(TestBed.inject(Router).url).toBe('/search?term=kubek&page=2&cursor=second');
  });

  it('starts from the first page for another word', async () => {
    const { asked, input } = await open('/search?term=kubek&page=2&cursor=second');
    await asked();

    input.value = 'bluza';
    input.dispatchEvent(new Event('input'));

    expect(await asked()).toEqual({ q: 'bluza', limit: '24' });
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/search?term=bluza'));
  });
});
