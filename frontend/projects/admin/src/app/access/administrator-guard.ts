import { inject } from '@angular/core';
import { CanActivateChildFn, RedirectCommand, Router } from '@angular/router';
import { KeycloakPages } from '@festival/shared/keycloak';
import { Session } from '@festival/shared/session/session';

/**
 * Lets in an administrator only. A signed-out person goes straight to sign in, and comes back to the page; after a
 * sign-in that failed, or with an account that is no administrator's, they are told so at the same address.
 */
export const administratorGuard: CanActivateChildFn = (route, state) => {
  const session = inject(Session);
  if (session.administrator()) {
    return true;
  }
  if (session.signedIn() || route.queryParamMap.get('login') === 'failed') {
    return new RedirectCommand(inject(Router).parseUrl('/no-access'), { skipLocationChange: true });
  }
  inject(KeycloakPages).signIn(state.url);
  return false;
};
