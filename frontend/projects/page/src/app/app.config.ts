import { ApplicationConfig } from '@angular/core';
import { provideFestival } from '@festival/shared/providers';
import { provideUiTheme } from '@vertyll/ui/utilities';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [provideFestival('page', routes), provideUiTheme({ scheme: 'light' })],
};
