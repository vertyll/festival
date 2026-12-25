import { HttpClient } from '@angular/common/http';
import { effect, inject, Injectable, signal } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { entriesOf } from '@festival/shared/api/entries-of';
import { Session } from '@festival/shared/session/session';
import { catchError, map, Observable, throwError } from 'rxjs';

const URL = `${API}/account/wishlist`;

/** The products a signed-in person liked. */
@Injectable({ providedIn: 'root' })
export class Wishlist {
  private readonly http = inject(HttpClient);
  private readonly session = inject(Session);
  private readonly liked = signal<ReadonlySet<string>>(new Set());

  readonly productIds = this.liked.asReadonly();

  constructor() {
    effect(() => this.load());
  }

  /** Likes a product, or no longer; it shows at once, and is taken back when it could not be kept. */
  toggle(id: string): Observable<void> {
    const like = !this.liked().has(id);
    this.mark(id, like);
    const address = `${URL}/${encodeURIComponent(id)}`;
    return (like ? this.http.put(address, null) : this.http.delete(address)).pipe(
      map(() => undefined),
      catchError((error: unknown) => {
        this.mark(id, !like);
        return throwError(() => error);
      }),
    );
  }

  private load(): void {
    if (this.session.signedIn()) {
      this.http.get(`${URL}/product-ids`).subscribe(ids => this.liked.set(new Set(entriesOf<string>(ids))));
    }
  }

  private mark(id: string, like: boolean): void {
    this.liked.update(liked => new Set(like ? [...liked, id] : [...liked].filter(other => other !== id)));
  }
}
