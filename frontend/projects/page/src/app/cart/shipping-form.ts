import { httpResource } from '@angular/common/http';
import { Component, effect, input, output } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { API } from '@festival/shared/api/api';
import { ShippingDetails } from '@festival/shared/api/types';
import { atMost, email, required, textControl } from '@festival/shared/forms/checks';
import { FormErrors } from '@festival/shared/forms/form-errors';
import { LIMITS } from '@festival/shared/forms/limits';
import { LoadFailure } from '@festival/shared/ui/load-failure';
import { TranslatePipe } from '@ngx-translate/core';
import { UiField, UiInput } from '@vertyll/ui/field';
import { Busy } from '../shared/busy';

export type ShippingFormGroup = FormGroup<Record<keyof ShippingDetails, FormControl<string>>>;

const FIELDS: readonly { name: keyof ShippingDetails; label: string; type: string; autocomplete: string }[] = [
  { name: 'name', label: 'page.shipping.name', type: 'text', autocomplete: 'name' },
  { name: 'email', label: 'page.shipping.email', type: 'email', autocomplete: 'email' },
  { name: 'street_address', label: 'page.shipping.streetAddress', type: 'text', autocomplete: 'street-address' },
  { name: 'postal_code', label: 'page.shipping.postalCode', type: 'text', autocomplete: 'postal-code' },
  { name: 'city', label: 'page.shipping.city', type: 'text', autocomplete: 'address-level2' },
  { name: 'country', label: 'page.shipping.country', type: 'text', autocomplete: 'country-name' },
];

/** Where an order is to be sent, empty until the person's address is loaded. */
export function shippingForm(): ShippingFormGroup {
  return new FormGroup({
    name: textControl('', required, atMost(LIMITS.name)),
    email: textControl('', required, email),
    street_address: textControl('', required, atMost(LIMITS.streetAddress)),
    postal_code: textControl('', required, atMost(LIMITS.postalCode)),
    city: textControl('', required, atMost(LIMITS.name)),
    country: textControl('', required, atMost(LIMITS.name)),
  });
}

/** The address of a signed-in person, begun with the one last saved. Its buttons stand inside it. */
@Component({
  selector: 'app-shipping-form',
  imports: [Busy, LoadFailure, ReactiveFormsModule, TranslatePipe, UiField, UiInput],
  templateUrl: './shipping-form.html',
  styleUrl: './shipping-form.css',
})
export class ShippingForm {
  readonly form = input.required<ShippingFormGroup>();
  readonly errors = input.required<FormErrors>();

  /** The person sends the form, whether or not it is right. */
  readonly send = output();

  protected readonly fields = FIELDS;
  protected readonly saved = httpResource<ShippingDetails | null>(() => `${API}/account/address`);

  constructor() {
    effect(() => this.fill());
  }

  private fill(): void {
    const address = this.saved.hasValue() ? this.saved.value() : null;
    if (address) {
      this.form().patchValue(address);
    }
  }
}
