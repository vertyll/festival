package com.vertyll.festival.shop.address;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.security.UserIdentity;
import com.vertyll.festival.shop.ShippingDetailsRequest;
import com.vertyll.festival.shop.ShippingDetailsResponse;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Shipping address", description = "Where the orders of the signed-in person are delivered")
@RequestMapping("/account/address")
@RequiredArgsConstructor
class ShippingAddressController {

    private final ShippingAddressService service;

    @GetMapping
    @Operation(summary = "Get the shipping address, if the person has saved one")
    ResponseEntity<ShippingDetailsResponse> get(UserIdentity user) {
        return service.find(user.id()).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PutMapping
    @Operation(summary = "Save the shipping address")
    ShippingDetailsResponse save(@Valid @RequestBody ShippingDetailsRequest request, UserIdentity user) {
        return service.save(user.id(), request);
    }
}
