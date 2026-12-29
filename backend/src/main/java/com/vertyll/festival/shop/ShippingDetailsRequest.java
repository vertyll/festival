package com.vertyll.festival.shop;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import com.vertyll.festival.common.CountryCode;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.Texts;
import com.vertyll.festival.common.ValidationLimits;

public record ShippingDetailsRequest(
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.NAME_MAX_LENGTH, message = MessageKeys.TOO_LONG) String firstName,
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.NAME_MAX_LENGTH, message = MessageKeys.TOO_LONG) String lastName,
    @NotBlank(message = MessageKeys.REQUIRED) @Email(
        message = MessageKeys.EMAIL_INVALID
    ) @Size(max = ValidationLimits.EMAIL_MAX_LENGTH, message = MessageKeys.EMAIL_INVALID) String email,
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.STREET_MAX_LENGTH, message = MessageKeys.TOO_LONG) String street,
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.ZIP_MAX_LENGTH, message = MessageKeys.TOO_LONG) String zip,
    @NotBlank(
        message = MessageKeys.REQUIRED
    ) @Size(max = ValidationLimits.NAME_MAX_LENGTH, message = MessageKeys.TOO_LONG) String city,
    @NotBlank(message = MessageKeys.REQUIRED) @CountryCode String countryCode
) {

    public ShippingDetailsRequest {
        firstName = Texts.stripped(firstName);
        lastName = Texts.stripped(lastName);
        email = Texts.stripped(email);
        street = Texts.stripped(street);
        zip = Texts.stripped(zip);
        city = Texts.stripped(city);
    }
}
