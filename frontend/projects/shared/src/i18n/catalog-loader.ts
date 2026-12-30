import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { TranslateLoader } from '@ngx-translate/core';
import { map, Observable } from 'rxjs';
import { API } from '../api/api';
import { LOGIN_CLIENT } from '../keycloak';

type Catalog = Record<string, string>;

interface CatalogResponse {
  entries: Catalog;
}

/** The part of the back end's catalog this application shows: its own texts, and those both applications share. */
@Injectable()
export class CatalogLoader implements TranslateLoader {
  private readonly http = inject(HttpClient);
  private readonly part = inject(LOGIN_CLIENT);

  getTranslation(language: string): Observable<Catalog> {
    return this.http
      .get<CatalogResponse>(`${API}/translations/${language}`, { params: { part: this.part.toUpperCase() } })
      .pipe(map(({ entries }) => entries));
  }
}
