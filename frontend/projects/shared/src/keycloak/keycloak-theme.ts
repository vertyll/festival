import { effect, inject, Injectable, signal } from '@angular/core';
import { UiScheme, UiTheme } from '@vertyll/ui/utilities';
import { readCookie } from '../cookies';
import { writeShared } from './shared-cookie';

const SHARED_THEME = 'ui_theme_festival';

/** Whether the panel is light or dark, shared with its sign-in pages, both ways. The festival's page is light only. */
@Injectable({ providedIn: 'root' })
export class KeycloakTheme {
  private readonly theme = inject(UiTheme);
  private readonly started = signal(false);

  constructor() {
    effect(() => this.share(this.theme.scheme()));
  }

  /** Takes over the theme last chosen on Keycloak's pages, and shares each one chosen from then on. */
  start(): void {
    const theme = readCookie(SHARED_THEME);
    if (theme === 'system' || theme === 'light' || theme === 'dark') {
      this.theme.scheme.set(theme);
    }
    this.started.set(true);
  }

  private share(scheme: UiScheme): void {
    if (this.started()) {
      writeShared(SHARED_THEME, scheme);
    }
  }
}
