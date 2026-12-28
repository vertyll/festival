package com.vertyll.festival.shop.wishlist;

import java.nio.charset.StandardCharsets;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.json.JsonCompareMode;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

import com.vertyll.festival.IntegrationTest;
import com.vertyll.festival.common.MessageKeys;

import com.jayway.jsonpath.JsonPath;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import static com.vertyll.festival.TestUsers.admin;
import static com.vertyll.festival.TestUsers.customer;

@IntegrationTest
class WishlistIT {

    @Autowired
    MockMvc mvc;

    @Test
    void deletedProductDisappearsFromWishlists() throws Exception {
        String product = createProduct();

        mvc.perform(put("/account/wishlist/" + product).with(customer()).with(csrf()))
            .andExpect(status().isNoContent());
        mvc.perform(get("/account/wishlist/product-ids").with(customer()))
            .andExpect(jsonPath("$.items", hasItem(product)));

        mvc.perform(delete("/admin/products/" + product).with(admin()).with(csrf())).andExpect(status().isNoContent());

        mvc.perform(get("/account/wishlist/product-ids").with(customer()))
            .andExpect(jsonPath("$.items", not(hasItem(product))));
    }

    @Test
    void customerKeepsTheirShippingAddress() throws Exception {
        String address =
                """
                        {"first_name": "Jan", "last_name": "Kowalski", "email": "jan@example.com", "street": "Długa 1", "zip": "80-001",
                         "city": "Gdańsk", "country_code": "PL"}
                        """;

        mvc.perform(
            put("/account/address").with(customer())
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(address)
        ).andExpect(status().isOk()).andExpect(content().json(address, JsonCompareMode.STRICT));

        mvc.perform(get("/account/address").with(customer()))
            .andExpect(status().isOk())
            .andExpect(content().json(address, JsonCompareMode.STRICT));
    }

    @Test
    void invalidShippingAddressIsRefusedWithMessageKeys() throws Exception {
        mvc.perform(
            put("/account/address").with(customer()).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("""
                    {"first_name": " ", "last_name": "Kowalski", "email": "jan", "street": "Długa 1", "zip": "80-001",
                     "city": "Gdańsk", "country_code": "PL"}
                    """)
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors.first_name.code").value(MessageKeys.REQUIRED))
            .andExpect(jsonPath("$.errors.email.code").value(MessageKeys.EMAIL_INVALID));
    }

    private String createProduct() {
        MvcTestResult result = MockMvcTester.create(mvc)
            .perform(
                post("/admin/products").with(admin()).with(csrf()).contentType(MediaType.APPLICATION_JSON).content("""
                                      {"translations": [
                          {"language": "pl", "name": "Kubek", "description": null},
                          {"language": "en", "name": "Mug", "description": null}
                        ], "price": {"amount": 19.99, "currency": "PLN"}, "category": null,
                                       "images": [], "options": [], "variants": [{"value_codes": [], "stock": 5}]}
                                      """)
            );
        assertThat(result).hasStatus(HttpStatus.CREATED);
        return JsonPath.read(new String(result.getResponse().getContentAsByteArray(), StandardCharsets.UTF_8), "$.id");
    }
}
