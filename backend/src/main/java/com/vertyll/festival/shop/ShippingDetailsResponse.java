package com.vertyll.festival.shop;

public record ShippingDetailsResponse(
    String firstName,
    String lastName,
    String email,
    String street,
    String zip,
    String city,
    String countryCode
) {
}
