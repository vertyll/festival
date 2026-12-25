import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API } from '../api/api';
import { LanguageChoice } from './language-choice';

/** Asks the back end for what it says in the language the application is shown in. */
export const languageInterceptor: HttpInterceptorFn = (request, next) =>
  next(
    request.url.startsWith(`${API}/`)
      ? request.clone({ setHeaders: { 'Accept-Language': inject(LanguageChoice).current() } })
      : request,
  );
