import { httpResource, HttpResourceOptions, HttpResourceRef, HttpResourceRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { LanguageChoice } from './language-choice';

/** What the back end says in the reader's language, loaded anew once they choose another. */
export function translatedResource<T>(
  request: () => string | HttpResourceRequest | undefined,
  options?: Pick<HttpResourceOptions<T, unknown>, 'parse'>,
): HttpResourceRef<T | undefined> {
  const language = inject(LanguageChoice);
  return httpResource<T>(() => {
    // Read so that a change of it asks again; the interceptor puts it in the header.
    language.current();
    const asked = request();
    return typeof asked === 'string' ? { url: asked } : asked && { ...asked };
  }, options);
}
