package com.vertyll.festival.openapi;

import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.extensions.Extension;
import io.swagger.v3.oas.annotations.extensions.ExtensionProperty;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;

/**
 * What the description of the API says of the API itself. Its {@code x-api-id} is never changed, and never copied to
 * another API; its version is raised with every change of the API.
 */
@Configuration(proxyBeanMethods = false)
@OpenAPIDefinition(
    info = @Info(
        title = "Festival API",
        version = "3.0.0",
        description = "The shop, the line-up, the news, the sponsors and the translations of a music festival",
        contact = @Contact(name = "Vertyll", url = "https://github.com/vertyll/festival"),
        extensions = @Extension(
            properties = {
                @ExtensionProperty(name = "x-api-id", value = "2928a6f9-f396-4420-b053-66fb30862b32"),
                @ExtensionProperty(name = "x-audience", value = "component-internal")
            }
        )
    )
)
@SecurityScheme(
    name = OperationDescriptions.BEARER,
    description = "An access token of Keycloak; the browser is signed in by its session cookie instead",
    scheme = "bearer",
    type = SecuritySchemeType.HTTP,
    bearerFormat = "JWT"
)
class OpenApiConfig {
}
