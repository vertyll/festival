package com.vertyll.festival.shop.wishlist;

import org.bson.types.ObjectId;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.catalog.product.ProductCardResponse;
import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.ListResponse;
import com.vertyll.festival.security.UserIdentity;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Wishlist", description = "The products the signed-in person keeps for later")
@RequestMapping("/account/wishlist")
@RequiredArgsConstructor
class WishlistController {

    private final WishlistService service;

    @GetMapping
    @Operation(summary = "Get the products on the wishlist")
    ListResponse<ProductCardResponse> products(UserIdentity user, Language language) {
        return new ListResponse<>(service.products(user.id(), language));
    }

    @GetMapping("/product-ids")
    @Operation(summary = "Get only the identifiers of the products on the wishlist")
    ListResponse<ObjectId> productIds(UserIdentity user) {
        return new ListResponse<>(service.productIds(user.id()));
    }

    @PutMapping("/{productId}")
    @Operation(summary = "Add a product to the wishlist")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void add(@PathVariable ObjectId productId, UserIdentity user) {
        service.add(user.id(), productId);
    }

    @DeleteMapping("/{productId}")
    @Operation(summary = "Remove a product from the wishlist")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void remove(@PathVariable ObjectId productId, UserIdentity user) {
        service.remove(user.id(), productId);
    }
}
