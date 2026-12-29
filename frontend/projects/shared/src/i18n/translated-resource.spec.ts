import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Language } from '../api/language';
import { LanguageChoice } from './language-choice';
import { languageInterceptor } from './language-interceptor';
import { translatedResource } from './translated-resource';

describe('translatedResource', () => {
  it('asks in the language of the reader, and again once they choose another', async () => {
    const current = signal<Language>('pl');
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([languageInterceptor])),
        provideHttpClientTesting(),
        { provide: LanguageChoice, useValue: { current } },
      ],
    });
    const requests = TestBed.inject(HttpTestingController);
    const asked = () => {
      TestBed.tick();
      const answered = requests.expectOne('/api/products');
      answered.flush([]);
      return answered.request.headers.get('Accept-Language');
    };

    TestBed.runInInjectionContext(() => translatedResource<unknown[]>(() => '/api/products'));
    expect(asked()).toBe('pl');
    await Promise.resolve();

    current.set('en');
    expect(asked()).toBe('en');
  });
});
