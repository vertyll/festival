import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { TranslateLoader } from '@ngx-translate/core';
import { map, Observable } from 'rxjs';
import { API } from '../api/api';
import { LOGIN_CLIENT } from '../keycloak';

type Catalogue = Record<string, string>;

interface CatalogueResponse {
  entries: Catalogue;
}

/** The part of the back end's catalogue this application shows: its own texts, and those both applications share. */
@Injectable()
export class CatalogueLoader implements TranslateLoader {
  private readonly http = inject(HttpClient);
  private readonly part = inject(LOGIN_CLIENT);

  getTranslation(language: string): Observable<Catalogue> {
    return this.http
      .get<CatalogueResponse>(`${API}/translations/${language}`, { params: { part: this.part.toUpperCase() } })
      .pipe(map(({ entries }) => entries));
  }
}
