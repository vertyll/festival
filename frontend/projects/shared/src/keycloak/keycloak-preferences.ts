import { Injectable } from '@angular/core';
import { readCookie } from '../cookies';
import { writeShared } from './shared-cookie';

/** The name ends in the realm's, as Keycloak's themes build it: `realm` in `keycloak/realm-export.json`. */
const SHARED_LANGUAGE = 'ui_locale_festival';

/**
 * The language a person last chose, in an application or on Keycloak's pages, which all read and write it: a shared
 * record rather than a message, so they agree however the person moves between them.
 */
@Injectable({ providedIn: 'root' })
export class KeycloakPreferences {
  language(): string | null {
    return readCookie(SHARED_LANGUAGE);
  }

  shareLanguage(language: string): void {
    writeShared(SHARED_LANGUAGE, language);
  }
}
