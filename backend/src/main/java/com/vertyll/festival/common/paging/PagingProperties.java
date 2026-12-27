package com.vertyll.festival.common.paging;

import jakarta.validation.constraints.NotBlank;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * @param cursorKey
 *     the AES key that seals the cursors, 32 random bytes in Base64
 * @param pageUrl
 *     where the festival's page reaches the API, which the links between the pages of a list begin with
 * @param adminUrl
 *     where the panel reaches it, for the lists of the panel
 */
@Validated
@ConfigurationProperties("application.paging")
record PagingProperties(@NotBlank String cursorKey, @NotBlank String pageUrl, @NotBlank String adminUrl) {

    private static final String ADMIN = "/admin/";

    /** Where the client that asks for this path reaches the API. */
    String publicUrlOf(String path) {
        return path.startsWith(ADMIN) ? adminUrl : pageUrl;
    }
}
