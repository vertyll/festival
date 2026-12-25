import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, convertToParamMap, RedirectCommand, RouterStateSnapshot } from '@angular/router';
import { KeycloakPages } from '@festival/shared/keycloak';
import { Session } from '@festival/shared/session/session';
import { administratorGuard } from './administrator-guard';

describe('administratorGuard', () => {
  const enter = (person: { signedIn: boolean; administrator: boolean }, query = {}) => {
    const signIn = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        { provide: Session, useValue: { signedIn: () => person.signedIn, administrator: () => person.administrator } },
        { provide: KeycloakPages, useValue: { signIn } },
      ],
    });
    const route = { queryParamMap: convertToParamMap(query) } as ActivatedRouteSnapshot;
    const state = { url: '/orders' } as RouterStateSnapshot;
    return { signIn, answer: TestBed.runInInjectionContext(() => administratorGuard(route, state)) };
  };

  it('lets an administrator in', () => {
    expect(enter({ signedIn: true, administrator: true }).answer).toBe(true);
  });

  it('sends a signed-out person to sign in, and back to the page', () => {
    const { answer, signIn } = enter({ signedIn: false, administrator: false });

    expect(answer).toBe(false);
    expect(signIn).toHaveBeenCalledExactlyOnceWith('/orders');
  });

  it('tells of a failed sign-in, rather than trying again, and of an account that may not enter', () => {
    const failed = enter({ signedIn: false, administrator: false }, { login: 'failed' });
    expect(failed.answer).toBeInstanceOf(RedirectCommand);
    expect(failed.signIn).not.toHaveBeenCalled();

    TestBed.resetTestingModule();
    expect(enter({ signedIn: true, administrator: false }).answer).toBeInstanceOf(RedirectCommand);
  });
});
