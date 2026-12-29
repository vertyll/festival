import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { map, Observable, tap } from 'rxjs';
import { API } from '../api/api';
import { SessionUser } from '../api/session';
import { KeycloakPages } from '../keycloak';

/** Who is signed in. The session itself is the back end's; the browser holds only its cookie. */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly http = inject(HttpClient);
  private readonly pages = inject(KeycloakPages);
  private readonly state = signal<SessionUser | null>(null);

  readonly me = this.state.asReadonly();
  readonly signedIn = computed(() => this.state() !== null);

  /** The back end checks it as well; here it decides what is offered. */
  readonly administrator = computed(() => this.state()?.administrator ?? false);

  load(): Observable<SessionUser | null> {
    return this.http.get<{ user: SessionUser | null }>(`${API}/me`).pipe(
      map(({ user }) => user),
      tap(user => this.state.set(user)),
    );
  }

  signOut(): Observable<void> {
    return this.http
      .post<{ logout_url: string }>('/logout', {})
      .pipe(map(({ logout_url }) => this.pages.leaveFor(logout_url)));
  }
}
