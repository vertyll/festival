import { ApplicationConfig, inject, provideAppInitializer } from '@angular/core';
import { KeycloakTheme } from '@festival/shared/keycloak';
import { provideFestival } from '@festival/shared/providers';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideFestival('admin', routes), provideAppInitializer(() => inject(KeycloakTheme).start())],
};
