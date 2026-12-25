import { Component, inject, signal } from '@angular/core';
import { ErrorMessages } from '@festival/shared/errors/error-messages';
import { KeycloakAccount, SecondFactor } from '@festival/shared/keycloak';
import { Session } from '@festival/shared/session/session';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  heroArrowRightOnRectangle,
  heroLockClosed,
  heroShieldCheck,
  heroShieldExclamation,
} from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiAvatar } from '@vertyll/ui/avatar';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { UiTopBarAction } from '@vertyll/ui/top-bar';

/** The signed-in person: the password and the second factor on Keycloak's pages, and the way out. */
@Component({
  selector: 'app-account-menu',
  imports: [NgIcon, TranslatePipe, UiAvatar, UiMenu, UiMenuItem, UiMenuTrigger, UiTopBarAction],
  viewProviders: [
    provideIcons({
      heroArrowRightOnRectangle,
      heroLockClosed,
      heroShieldCheck,
      heroShieldExclamation,
    }),
  ],
  templateUrl: './account-menu.html',
  styleUrl: './account-menu.css',
})
export class AccountMenu {
  private readonly session = inject(Session);
  private readonly errors = inject(ErrorMessages);

  protected readonly account = inject(KeycloakAccount);
  protected readonly me = this.session.me;
  protected readonly secondFactor = signal<SecondFactor | null>(null);

  constructor() {
    // Asked for ahead, so that the menu does not grow while it is open.
    this.account.secondFactor().subscribe(factor => this.secondFactor.set(factor));
  }

  protected signOut(): void {
    this.session.signOut().subscribe({ error: (error: unknown) => this.errors.show(error) });
  }
}
