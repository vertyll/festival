import { API } from '@festival/shared/api/api';

/**
 * What the panel keeps lists of. Each has the same endpoints, `/api/admin/<kind>`, the same addresses, `/<kind>` and
 * `/<kind>/<id>`, and its texts under `admin.<kind>` in the catalogue.
 */
export type ResourceKind = 'artists' | 'attributes' | 'categories' | 'news' | 'products' | 'sponsors' | 'stages';

export interface Resource {
  readonly id: string;
}

/** The `<id>` in the address of something that is not there yet. */
export const NEW = 'new';

export function urlOf(kind: ResourceKind, id?: string): string {
  const all = `${API}/admin/${kind}`;
  return id === undefined ? all : `${all}/${encodeURIComponent(id)}`;
}
