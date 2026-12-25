import { httpResource } from '@angular/common/http';
import { computed, Injectable } from '@angular/core';
import { API } from '@festival/shared/api/api';
import { ShopSettings as Settings } from '@festival/shared/api/types';

/** How the shop works, as the festival set it: the currency, the price of delivery, whether orders are taken. */
@Injectable({ providedIn: 'root' })
export class ShopSettings {
  private readonly settings = httpResource<Settings>(() => `${API}/settings`);

  /** Nothing until they are loaded. */
  readonly current = computed(() => (this.settings.hasValue() ? this.settings.value() : undefined));
}
