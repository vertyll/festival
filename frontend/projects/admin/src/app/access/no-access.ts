import { Component, inject } from '@angular/core';
import { ErrorMessages } from '@festival/shared/errors/error-messages';
import { RichText } from '@festival/shared/i18n/rich-text';
import { KeycloakPages } from '@festival/shared/keycloak';
import { Session } from '@festival/shared/session/session';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiEmptyState } from '@vertyll/ui/empty-state';

/** Says why the panel does not open: the sign-in failed, or the account is no administrator's. */
@Component({
  selector: 'app-no-access',
  imports: [RichText, TranslatePipe, UiButton, UiEmptyState],
  template: `
    <ui-empty-state [level]="1" [heading]="'admin.access.title' | translate">
      @if (session.me(); as me) {
        <p><app-rich-text [text]="'admin.access.notAdministrator' | translate: { email: me.email }" /></p>
        <button uiButton type="button" (click)="signOut()">{{ 'admin.account.signOut' | translate }}</button>
      } @else {
        <p>{{ 'admin.access.failed' | translate }}</p>
        <button uiButton type="button" (click)="pages.signIn('/')">{{ 'admin.account.signIn' | translate }}</button>
      }
    </ui-empty-state>
  `,
})
export class NoAccess {
  private readonly errors = inject(ErrorMessages);

  protected readonly session = inject(Session);
  protected readonly pages = inject(KeycloakPages);

  protected signOut(): void {
    this.session.signOut().subscribe({ error: (error: unknown) => this.errors.show(error) });
  }
}
