package com.vertyll.festival.openapi;

import org.bson.types.ObjectId;
import org.springdoc.core.utils.SpringDocUtils;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.paging.PageCursor;
import com.vertyll.festival.security.UserIdentity;

import io.swagger.v3.core.converter.ModelConverter;
import io.swagger.v3.core.jackson.ModelResolver;
import tools.jackson.databind.PropertyNamingStrategies;
import tools.jackson.databind.json.JsonMapper;

/** Names the fields in the API's description as the API writes them; springdoc reads the models with its own mapper. */
@Configuration(proxyBeanMethods = false)
@ConditionalOnProperty("springdoc.api-docs.enabled")
class OpenApiModels {

    /**
     * A cursor is written as an address and read from a text, an identifier is a text; who asks, and in which language,
     * is no parameter of an endpoint
     * but comes with the request.
     */
    OpenApiModels() {
        SpringDocUtils.getConfig()
            .replaceWithClass(PageCursor.class, String.class)
            .replaceWithClass(ObjectId.class, String.class)
            .addRequestWrapperToIgnore(UserIdentity.class, Language.class);
    }

    @Bean
    ModelResolver modelResolver() {
        return new ModelResolver(
            JsonMapper.builder().propertyNamingStrategy(PropertyNamingStrategies.SNAKE_CASE).build()
        ).openapi31(true);
    }

    /** The values may grow without the API being broken; a client has a default for one it does not know. */
    @Bean
    ModelConverter openEnumerations() {
        return new OpenEnumerations();
    }

    @Bean
    OperationDescriptions operationDescriptions() {
        return new OperationDescriptions();
    }
}
