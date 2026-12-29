package com.vertyll.festival.keycloak;

import org.springframework.boot.http.client.ClientHttpRequestFactoryBuilder;
import org.springframework.boot.http.client.HttpClientSettings;
import org.springframework.http.client.ClientHttpRequestFactory;
import org.springframework.stereotype.Component;

/**
 * How the application reaches Keycloak over HTTP: the account API, the token endpoint and the key set alike, through
 * one client with the timeouts of {@code spring.http.clients}, so a Keycloak that stops answering fails a request
 * instead of holding its thread.
 */
@Component
public final class KeycloakHttp {

    private final ClientHttpRequestFactory requests;

    KeycloakHttp(ClientHttpRequestFactoryBuilder<?> requestFactories, HttpClientSettings httpClients) {
        this.requests = requestFactories.build(httpClients);
    }

    public ClientHttpRequestFactory requestFactory() {
        return requests;
    }
}
