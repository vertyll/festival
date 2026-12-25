import { provideHttpClient, withInterceptors, withXsrfConfiguration } from '@angular/common/http';
import {
  EnvironmentProviders,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  provideRouter,
  Routes,
  TitleStrategy,
  withComponentInputBinding,
  withInMemoryScrolling,
} from '@angular/router';
import { provideNgIconsConfig, withContentSecurityPolicy } from '@ng-icons/core';
import {
  provideMissingTranslationHandler,
  provideTranslateCompiler,
  provideTranslateLoader,
  provideTranslateService,
} from '@ngx-translate/core';
import { provideUiLocale } from '@vertyll/ui/utilities';
import { forkJoin } from 'rxjs';
import { CatalogueLoader } from './i18n/catalogue-loader';
import { IcuMessageCompiler } from './i18n/icu-message-compiler';
import { LanguageChoice } from './i18n/language-choice';
import { languageInterceptor } from './i18n/language-interceptor';
import { ReportingMissingTranslationHandler } from './i18n/reporting-missing-translation-handler';
import { LOGIN_CLIENT, LoginClient } from './keycloak';
import { PageTitle } from './page-title';
import { csrfCookieName } from './session/csrf-cookie';
import { Session } from './session/session';
import { sessionInterceptor } from './session/session-interceptor';
import { uiTexts } from './ui-texts';

/**
 * What both applications stand on: the back end, the texts, the session and the library.
 *
 * @param client - whose Keycloak client a person signs in with
 */
export function provideFestival(client: LoginClient, routes: Routes): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideBrowserGlobalErrorListeners(),
    provideHttpClient(
      withXsrfConfiguration({ cookieName: csrfCookieName(location.protocol), headerName: 'X-XSRF-TOKEN' }),
      withInterceptors([languageInterceptor, sessionInterceptor]),
    ),
    provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    { provide: TitleStrategy, useExisting: PageTitle },
    { provide: LOGIN_CLIENT, useValue: client },
    provideTranslateService(),
    provideTranslateLoader(CatalogueLoader),
    provideTranslateCompiler(IcuMessageCompiler),
    provideMissingTranslationHandler(ReportingMissingTranslationHandler),
    // The texts and who is signed in, before the first page shows. `/me` brings the CSRF cookie too.
    provideAppInitializer(() => forkJoin([inject(LanguageChoice).start(), inject(Session).load()])),
    provideUiLocale(() => inject(LanguageChoice).locale),
    uiTexts,
    // Icons apply their SVG style through the DOM, as the Content Security Policy refuses style attributes.
    provideNgIconsConfig({}, withContentSecurityPolicy()),
  ]);
}
