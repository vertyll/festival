package com.vertyll.festival.catalog.product;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.List;

import org.jspecify.annotations.Nullable;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.vertyll.festival.IntegrationTest;
import com.vertyll.festival.common.ErrorCode;
import com.vertyll.festival.common.MessageKeys;

import com.jayway.jsonpath.JsonPath;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import static com.vertyll.festival.TestUsers.admin;

@IntegrationTest
class CatalogIT {

    @Autowired
    MockMvc mvc;

    @Test
    void customerSeesProductInNestedCategoryWithStockHiddenPerSettings() throws Exception {
        String clothes = createdId(post("/admin/categories"), category("Odzież", null));
        String tShirts = createdId(post("/admin/categories"), category("Koszulki", clothes));
        String product = createdId(
            post("/admin/products"),
            """
                      {
                        "translations": [
                      {"language": "pl", "name": "Koszulka festiwalowa", "description": null},
                      {"language": "en", "name": "Festival T-shirt", "description": null}
                    ],
                        "price": {"amount": 79.90, "currency": "PLN"},
                        "category": {"id": "%s"},
                        "images": ["https://media.example.com/uploads/a.webp"],
                        "options": [{
                          "code": "size",
                          "translations": [{"language": "pl", "name": "Rozmiar"}, {"language": "en", "name": "Size"}],
                          "values": [
                            {"code": "s", "translations": [{"language": "pl", "label": "S"}, {"language": "en", "label": "S"}]},
                            {"code": "m", "translations": [{"language": "pl", "label": "M"}, {"language": "en", "label": "M"}]}
                          ]
                        }],
                        "variants": [
                          {"value_codes": ["m"], "stock": 0},
                          {"value_codes": ["s"], "stock": 3}
                        ]
                      }
                      """
                .formatted(tShirts)
        );

        mvc.perform(get("/products/" + product).header(HttpHeaders.ACCEPT_LANGUAGE, "en-GB,pl;q=0.5"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(product))
            .andExpect(jsonPath("$.price.amount").value(79.9))
            .andExpect(jsonPath("$.total_stock").value(3))
            .andExpect(jsonPath("$.name").value("Festival T-shirt"))
            .andExpect(jsonPath("$.language").value("en"))
            .andExpect(jsonPath("$.translations").doesNotExist())
            .andExpect(jsonPath("$.options[0].name").value("Size"))
            .andExpect(jsonPath("$.variants[0].value_codes[0]").value("s"))
            .andExpect(jsonPath("$.variants[0].available").value(true))
            .andExpect(jsonPath("$.variants[0].stock").isEmpty())
            .andExpect(jsonPath("$.variants[1].available").value(false))
            .andExpect(jsonPath("$.category_path[0].name").value("Odzież (en)"))
            .andExpect(jsonPath("$.category_path[1].name").value("Koszulki (en)"));
    }

    @Test
    void adminProductIsAnsweredInTheShapeTheAdminPanelReads() {
        String product =
                """
                        {
                          "translations": [{"language": "pl", "name": "Bluza", "description": "Ciepła"}, {"language": "en", "name": "Hoodie", "description": "Warm"}],
                          "price": {"amount": 129.00, "currency": "PLN"},
                          "category": null,
                          "images": ["https://media.example.com/uploads/b.webp"],
                          "options": [{
                            "code": "size",
                            "translations": [{"language": "pl", "name": "Rozmiar"}, {"language": "en", "name": "Size"}],
                            "values": [
                              {"code": "s", "translations": [{"language": "pl", "label": "S"}, {"language": "en", "label": "S"}]},
                              {"code": "m", "translations": [{"language": "pl", "label": "M"}, {"language": "en", "label": "M"}]}
                            ]
                          }],
                          "variants": [
                            {"value_codes": ["m"], "stock": 4},
                            {"value_codes": ["s"], "stock": 2}
                          ]
                        }
                        """;

        MvcTestResult result = MockMvcTester.create(mvc)
            .perform(asAdmin(post("/admin/products")).header(HttpHeaders.ACCEPT_LANGUAGE, "en").content(product));

        assertThat(result).hasStatus(HttpStatus.CREATED)
            .headers()
            .hasHeaderSatisfying(
                HttpHeaders.LOCATION,
                location -> assertThat(location).first()
                    .asString()
                    .startsWith("http://127.0.0.1:3001/api/admin/products/")
            );
        String body = new String(result.getResponse().getContentAsByteArray(), StandardCharsets.UTF_8);
        String id = JsonPath.read(body, "$.id");
        String createdAt = JsonPath.read(body, "$.created_at");
        String updatedAt = JsonPath.read(body, "$.updated_at");
        assertThat(result).bodyJson().isStrictlyEqualTo("""
                {
                  "id": "%s",
                  "name": "Hoodie",
                  "description": "Warm",
                  "language": "en",
                  "translations": [
                    {"language": "pl", "name": "Bluza", "description": "Ciepła"},
                    {"language": "en", "name": "Hoodie", "description": "Warm"}
                  ],
                  "price": {"amount": 129.00, "currency": "PLN"},
                  "category": null,
                  "images": ["https://media.example.com/uploads/b.webp"],
                  "options": [{
                    "code": "size",
                    "name": "Size",
                    "translations": [{"language": "pl", "name": "Rozmiar"}, {"language": "en", "name": "Size"}],
                    "values": [
                      {
                        "code": "s",
                        "label": "S",
                        "translations": [{"language": "pl", "label": "S"}, {"language": "en", "label": "S"}]
                      },
                      {
                        "code": "m",
                        "label": "M",
                        "translations": [{"language": "pl", "label": "M"}, {"language": "en", "label": "M"}]
                      }
                    ]
                  }],
                  "variants": [
                    {"value_codes": ["s"], "stock": 2},
                    {"value_codes": ["m"], "stock": 4}
                  ],
                  "created_at": "%s",
                  "updated_at": "%s"
                }
                """.formatted(id, createdAt, updatedAt));
    }

    @Test
    void attributeIsAnsweredInTheShapeTheAdminPanelReads() {
        String attribute =
                """
                        {
                          "translations": [{"language": "pl", "name": "Kolor"}, {"language": "en", "name": "Colour"}],
                          "values": [{"code": "black", "translations": [{"language": "pl", "label": "Czarny"}, {"language": "en", "label": "Black"}]}]
                        }
                        """;

        MvcTestResult result = MockMvcTester.create(mvc).perform(asAdmin(post("/admin/attributes")).content(attribute));

        assertThat(result).hasStatus(HttpStatus.CREATED)
            .headers()
            .hasHeaderSatisfying(
                HttpHeaders.LOCATION,
                location -> assertThat(location).first()
                    .asString()
                    .startsWith("http://127.0.0.1:3001/api/admin/attributes/")
            );
        String body = new String(result.getResponse().getContentAsByteArray(), StandardCharsets.UTF_8);
        String id = JsonPath.read(body, "$.id");
        assertThat(result).bodyJson().isStrictlyEqualTo("""
                {
                  "id": "%s",
                  "name": "Kolor",
                  "language": "pl",
                  "translations": [{"language": "pl", "name": "Kolor"}, {"language": "en", "name": "Colour"}],
                  "values": [{
                    "code": "black",
                    "label": "Czarny",
                    "translations": [{"language": "pl", "label": "Czarny"}, {"language": "en", "label": "Black"}]
                  }]
                }
                """.formatted(id));
    }

    @Test
    void nestedOptionValuesAreValidatedWithMessageKeys() throws Exception {
        mvc.perform(
            asAdmin(post("/admin/products")).content(
                """
                              {
                                "translations": [
                          {"language": "pl", "name": "Czapka", "description": null},
                          {"language": "en", "name": "Cap", "description": null}
                        ], "price": {"amount": 10.00, "currency": "PLN"},
                                "category": null, "images": [],
                                "options": [{
                                  "code": "color",
                                  "translations": [{"language": "pl", "name": "Kolor"}, {"language": "en", "name": "Colour"}],
                                  "values": [{"code": "Black!", "translations": [{"language": "pl", "label": "Czarny"}, {"language": "en", "label": "Black"}]}]
                                }],
                                "variants": [{"value_codes": ["black"], "stock": 1}]
                              }
                              """
            )
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors['options[0].values[0].code'].code").value(MessageKeys.CODE_INVALID));
        mvc.perform(
            asAdmin(post("/admin/attributes")).content(
                """
                        {"translations": [{"language": "pl", "name": "Kolor"}, {"language": "en", "name": "Colour"}], "values": [{"code": "black", "translations": []}]}
                        """
            )
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors['values[0].translations'].code").value(MessageKeys.EVERY_LANGUAGE));
    }

    @Test
    void variantsMustCoverEveryCombination() throws Exception {
        mvc.perform(
            asAdmin(post("/admin/products")).content(
                """
                              {
                                "translations": [
                          {"language": "pl", "name": "Czapka", "description": null},
                          {"language": "en", "name": "Cap", "description": null}
                        ], "price": {"amount": 10.00, "currency": "PLN"},
                                "category": null, "images": [],
                                "options": [{
                                  "code": "color",
                                  "translations": [{"language": "pl", "name": "Kolor"}, {"language": "en", "name": "Colour"}],
                                  "values": [
                                    {"code": "black", "translations": [{"language": "pl", "label": "Czarny"}, {"language": "en", "label": "Black"}]},
                                    {"code": "white", "translations": [{"language": "pl", "label": "Biały"}, {"language": "en", "label": "White"}]}
                                  ]
                                }],
                                "variants": [{"value_codes": ["black"], "stock": 1}]
                              }
                              """
            )
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value(ErrorCode.PRODUCT_VARIANTS_MISMATCH.key()));
    }

    @Test
    void priceAndStockHaveUpperLimits() throws Exception {
        mvc.perform(asAdmin(post("/admin/products")).content("""
                      {
                        "translations": [
                  {"language": "pl", "name": "Czapka", "description": null},
                  {"language": "en", "name": "Cap", "description": null}
                ], "price": {"amount": 100000000.00, "currency": "PLN"},
                        "category": null, "images": [], "options": [],
                        "variants": [{"value_codes": [], "stock": 1000001}]
                      }
                      """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors['price.amount'].code").value(MessageKeys.TOO_LARGE))
            .andExpect(jsonPath("$.errors['price.amount'].args.value").value("99999999.99"))
            .andExpect(jsonPath("$.errors['variants[0].stock'].code").value(MessageKeys.TOO_LARGE))
            .andExpect(jsonPath("$.errors['variants[0].stock'].args.value").value(1_000_000));
    }

    @Test
    void everyLanguageIsRequiredAndErrorsAreReturnedAsKeys() throws Exception {
        mvc.perform(
            asAdmin(post("/admin/stages")).content(
                "{\"translations\":[{\"language\":\"pl\",\"name\":\"Scena\"},{\"language\":\"en\",\"name\":\" \"}]}"
            )
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value(ErrorCode.INVALID_FORM.key()))
            .andExpect(jsonPath("$.errors['translations[1].name'].code").value(MessageKeys.REQUIRED));
        mvc.perform(
            asAdmin(post("/admin/stages")).content(
                "{\"translations\":[{\"language\":\"pl\",\"name\":\"Scena\"},{\"language\":\"en\",\"name\":\"%s\"}]}"
                    .formatted("x".repeat(51))
            )
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors['translations[1].name'].code").value(MessageKeys.TOO_LONG))
            .andExpect(jsonPath("$.errors['translations[1].name'].args.max").value(50));
    }

    @Test
    void aTextInOneLanguageOnlyIsRefused() throws Exception {
        mvc.perform(asAdmin(post("/admin/stages")).content("""
                {"translations": [{"language": "pl", "name": "Scena"}]}
                """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors.translations.code").value(MessageKeys.EVERY_LANGUAGE));
        mvc.perform(asAdmin(post("/admin/products")).content("""
                {
                  "translations": [
                    {"language": "pl", "name": "Czapka", "description": "Ciepła"},
                    {"language": "en", "name": "Cap", "description": null}
                  ],
                  "price": {"amount": 10.00, "currency": "PLN"}, "category": null, "images": [], "options": [],
                  "variants": [{"value_codes": [], "stock": 1}]
                }
                """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors['translations[1].description'].code").value(MessageKeys.REQUIRED));
    }

    @Test
    void aListIsInOneLanguageAndTheFormInEvery() throws Exception {
        String id = createdId(post("/admin/categories"), category("Kubki", null));
        String inList = "$.items[?(@.id == '" + id + "')]";

        mvc.perform(asAdmin(get("/admin/categories")).header(HttpHeaders.ACCEPT_LANGUAGE, "en"))
            .andExpect(jsonPath(inList + ".name").value("Kubki (en)"))
            .andExpect(jsonPath(inList + ".language").value("en"))
            .andExpect(jsonPath(inList + ".translations").doesNotExist());
        mvc.perform(asAdmin(get("/admin/categories")))
            .andExpect(jsonPath(inList + ".name").value("Kubki"))
            .andExpect(jsonPath(inList + ".language").value("pl"));
        mvc.perform(asAdmin(get("/admin/categories")).header(HttpHeaders.ACCEPT_LANGUAGE, "de"))
            .andExpect(jsonPath(inList + ".language").value("pl"));
        mvc.perform(asAdmin(get("/admin/categories/" + id)))
            .andExpect(jsonPath("$.translations[0].language").value("pl"))
            .andExpect(jsonPath("$.translations[0].name").value("Kubki"))
            .andExpect(jsonPath("$.translations[1].language").value("en"))
            .andExpect(jsonPath("$.translations[1].name").value("Kubki (en)"));
    }

    @Test
    void unknownFieldsAreRejected() throws Exception {
        mvc.perform(
            asAdmin(post("/admin/stages")).content(
                "{\"translations\":[{\"language\":\"pl\",\"name\":\"Scena\"},{\"language\":\"en\",\"name\":\"Stage\"}],\"created_at\":\"2020-01-01\"}"
            )
        ).andExpect(status().isBadRequest());
    }

    @Test
    void searchTreatsRegexMetacharactersLiterally() throws Exception {
        mvc.perform(get("/products").param("q", "(a+)+$[")).andExpect(status().isOk());
    }

    @Test
    void productsComeByPagesWithNoneTwice() throws Exception {
        for (String name : List.of("Strona A", "Strona B", "Strona C")) {
            createdId(post("/admin/products"), """
                    {
                      "translations": [
                        {"language": "pl", "name": "%s", "description": "Opis"},
                        {"language": "en", "name": "%s", "description": "Description"}
                      ],
                      "price": {"amount": 5.00, "currency": "PLN"}, "category": null, "images": [], "options": [],
                      "variants": [{"value_codes": [], "stock": 1}]
                    }
                    """.formatted(name, name));
        }

        String first = mvc.perform(get("/products?q=strona&limit=2").header("Prefer", "return=total-count"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.items[*].name").value(contains("Strona C", "Strona B")))
            .andExpect(jsonPath("$.total").value(3))
            .andExpect(header().stringValues("Vary", hasItem("Prefer")))
            .andExpect(header().string("Preference-Applied", "return=total-count"))
            .andExpect(jsonPath("$.prev").doesNotExist())
            .andReturn()
            .getResponse()
            .getContentAsString();
        mvc.perform(get(follow(first, "$.next", "http://localhost:3000/api")))
            .andExpect(jsonPath("$.items[*].name").value(contains("Strona A")))
            .andExpect(jsonPath("$.total").doesNotExist())
            .andExpect(header().doesNotExist("Preference-Applied"))
            .andExpect(jsonPath("$.next").doesNotExist());
        // The products cost the same, so their order rests on the identifier.
        String cheapest = mvc.perform(get("/products?q=strona&limit=2&sort=price"))
            .andExpect(jsonPath("$.items[*].name").value(contains("Strona A", "Strona B")))
            .andReturn()
            .getResponse()
            .getContentAsString();
        mvc.perform(get(follow(cheapest, "$.next", "http://localhost:3000/api")))
            .andExpect(jsonPath("$.items[*].name").value(contains("Strona C")));
        String panel = mvc.perform(get("/admin/products?q=strona&limit=2").with(admin()))
            .andReturn()
            .getResponse()
            .getContentAsString();
        mvc.perform(get(follow(panel, "$.last", "http://127.0.0.1:3001/api")).with(admin()))
            .andExpect(jsonPath("$.items[*].name").value(contains("Strona A")));
        mvc.perform(get("/products").param("limit", "101")).andExpect(status().isBadRequest());
        mvc.perform(get("/products").param("sort", "stock")).andExpect(status().isBadRequest());
        mvc.perform(get("/products").param("cursor", "nonsense")).andExpect(status().isBadRequest());
    }

    @Test
    void categoryCannotBecomeItsOwnAncestor() throws Exception {
        String parent = createdId(post("/admin/categories"), category("A", null));
        String child = createdId(post("/admin/categories"), category("B", parent));

        mvc.perform(asAdmin(put("/admin/categories/" + parent)).content(category("A", child)))
            .andExpect(status().isBadRequest());
    }

    private String createdId(MockHttpServletRequestBuilder request, String body) {
        MvcTestResult result = MockMvcTester.create(mvc).perform(asAdmin(request).content(body));
        assertThat(result).hasStatus(HttpStatus.CREATED);
        return JsonPath.read(new String(result.getResponse().getContentAsByteArray(), StandardCharsets.UTF_8), "$.id");
    }

    private static String category(String name, @Nullable String parentId) {
        return "{\"translations\":[{\"language\":\"pl\",\"name\":\"%s\"},{\"language\":\"en\",\"name\":\"%s (en)\"}],\"parent\":%s}"
            .formatted(name, name, parentId == null ? "null" : "{\"id\":\"" + parentId + "\"}");
    }

    private static MockHttpServletRequestBuilder asAdmin(MockHttpServletRequestBuilder request) {
        return request.with(admin()).with(csrf()).contentType(MediaType.APPLICATION_JSON);
    }

    /** The address in a link, as the proxy in front hands it on. */
    private static URI follow(String page, String link, String publicUrl) {
        String address = JsonPath.read(page, link);
        assertThat(address).startsWith(publicUrl);
        return URI.create(address.substring(publicUrl.length()));
    }
}
