// The way into Keycloak's pages and what the applications share with them. Only what this file exports is meant for use
// elsewhere; the files beside it are this module's own.
export { KeycloakAccount } from './keycloak-account';
export type { SecondFactor } from './keycloak-account';
export { KeycloakPages, LOGIN_CLIENT, type LoginClient } from './keycloak-pages';
export { KeycloakPreferences } from './keycloak-preferences';
export { KeycloakTheme } from './keycloak-theme';
