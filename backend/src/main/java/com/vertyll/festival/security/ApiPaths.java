package com.vertyll.festival.security;

import java.util.Arrays;

import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.OrRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;

/** The resources of the API, apart from the paths of the sign-in and of the application's health. */
final class ApiPaths {

    private static final String[] PATTERNS = {
        "/account/**",
        "/admin/**",
        "/artists/**",
        "/me",
        "/news/**",
        "/orders/**",
        "/products/**",
        "/settings",
        "/sponsors",
        "/translations/**"
    };

    private ApiPaths() {
    }

    static RequestMatcher matcher() {
        PathPatternRequestMatcher.Builder paths = PathPatternRequestMatcher.withDefaults();
        return new OrRequestMatcher(Arrays.stream(PATTERNS).<RequestMatcher>map(paths::matcher).toList());
    }
}
