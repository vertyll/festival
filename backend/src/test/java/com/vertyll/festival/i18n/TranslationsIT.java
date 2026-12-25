package com.vertyll.festival.i18n;

import java.io.ByteArrayInputStream;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.RequestBuilder;

import com.vertyll.festival.IntegrationTest;
import com.vertyll.festival.common.MessageKeys;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import static com.vertyll.festival.TestUsers.admin;

@IntegrationTest
class TranslationsIT {

    private static final String REQUIRED_PATH = "/api/admin/translations/validation.required";
    private static final String TOO_LONG_PATH = "/api/admin/translations/validation.tooLong";
    private static final String EXPORT_PATH = "/api/admin/translations/export";
    private static final String IMPORT_PATH = "/api/admin/translations/import";

    @Autowired
    MockMvc mvc;

    @Test
    void messagesAreServedPerLanguage() throws Exception {
        mvc.perform(get("/api/translations/en"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.entries['validation.required']").isString());
        mvc.perform(get("/api/translations/xx")).andExpect(status().isNotFound());
    }

    @Test
    void anApplicationGetsItsOwnTextsAndTheSharedOnes() throws Exception {
        mvc.perform(get("/api/translations/en").param("part", "page"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.language").value("en"))
            .andExpect(jsonPath("$.entries['page.search.title']").isString())
            .andExpect(jsonPath("$.entries['validation.required']").isString())
            .andExpect(jsonPath("$.entries['admin.orders.title']").doesNotExist());
        mvc.perform(get("/api/translations/en").param("part", "admin"))
            .andExpect(jsonPath("$.entries['admin.orders.title']").isString())
            .andExpect(jsonPath("$.entries['common.loading']").isString())
            .andExpect(jsonPath("$.entries['page.search.title']").doesNotExist());
        mvc.perform(get("/api/translations/en"))
            .andExpect(jsonPath("$.entries['admin.orders.title']").isString())
            .andExpect(jsonPath("$.entries['page.search.title']").isString());
        mvc.perform(get("/api/translations/en").param("part", "other")).andExpect(status().isBadRequest());
    }

    @Test
    void messagesAreSentAgainOnlyOnceTheyHaveChanged() throws Exception {
        String etag = mvc.perform(get("/api/translations/en"))
            .andExpect(header().string(HttpHeaders.CACHE_CONTROL, "no-cache"))
            .andReturn()
            .getResponse()
            .getHeader(HttpHeaders.ETAG);

        mvc.perform(get("/api/translations/en").header(HttpHeaders.IF_NONE_MATCH, etag))
            .andExpect(status().isNotModified());
    }

    @Test
    void aMessageWithADefaultCannotBeEmpty() throws Exception {
        mvc.perform(update(REQUIRED_PATH, "pl", " "))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value(MessageKeys.TRANSLATION_EMPTY))
            .andExpect(jsonPath("$.args.language").value("pl"));
    }

    @Test
    void administratorCustomizesAndResetsMessage() throws Exception {
        mvc.perform(update(REQUIRED_PATH, "en", "{count, plural, one {x}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors.text.code").value(MessageKeys.ICU_INVALID));

        mvc.perform(update(REQUIRED_PATH, "en", "Required"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.translations[0].customized").value(false))
            .andExpect(jsonPath("$.translations[1].language").value("en"))
            .andExpect(jsonPath("$.translations[1].text").value("Required"))
            .andExpect(jsonPath("$.translations[1].customized").value(true))
            .andExpect(jsonPath("$.translations[1].defaultText").value("This field is required."));
        mvc.perform(get("/api/translations/en"))
            .andExpect(jsonPath("$.entries['validation.required']").value("Required"));

        mvc.perform(delete(REQUIRED_PATH + "/en").with(admin()).with(csrf()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.translations[1].customized").value(false));
        mvc.perform(delete(REQUIRED_PATH + "/xx").with(admin()).with(csrf()))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.code").value(MessageKeys.LANGUAGE_NOT_FOUND));
        mvc.perform(get("/api/translations/en"))
            .andExpect(jsonPath("$.entries['validation.required']").value("This field is required."));
    }

    @Test
    void placeholdersMissingFromDefaultMessageAreRejected() throws Exception {
        mvc.perform(update(TOO_LONG_PATH, "en", "At most {max} characters, {unknown}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value(MessageKeys.TRANSLATION_UNKNOWN_PLACEHOLDERS))
            .andExpect(jsonPath("$.args.language").value("en"))
            .andExpect(jsonPath("$.args.placeholders").value("{unknown}"));
    }

    @Test
    void aPluralWithoutEveryFormOfItsLanguageIsRejected() throws Exception {
        mvc.perform(update(TOO_LONG_PATH, "pl", "{max, plural, one {#} other {#}}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value(MessageKeys.TRANSLATION_PLURAL_FORMS))
            .andExpect(jsonPath("$.args.forms").value("one, few, many, other"));
    }

    @Test
    void nobodyChangesTheTermsAndThePolicies() throws Exception {
        String termsPath = "/api/admin/translations/legal.termsOfUse.p1";

        mvc.perform(update(termsPath, "pl", "Inne warunki"))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.code").value(MessageKeys.TRANSLATION_LOCKED));
        mvc.perform(delete(termsPath + "/pl").with(admin()).with(csrf())).andExpect(status().isConflict());
        mvc.perform(
            importFile(
                TranslationSpreadsheetTest.sheet(
                    new String[] {
                        "key",
                        "pl",
                        "en"
                    },
                    new String[] {
                        "legal.termsOfUse.p1",
                        "Inne warunki",
                        "Other terms"
                    }
                )
            )
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value(MessageKeys.TRANSLATION_IMPORT_REJECTED))
            .andExpect(
                jsonPath("$.args.rejections[*].code").value(
                    contains(MessageKeys.TRANSLATION_IMPORT_LOCKED_KEY, MessageKeys.TRANSLATION_IMPORT_LOCKED_KEY)
                )
            );
        mvc.perform(get("/api/admin/translations").with(admin()))
            .andExpect(jsonPath("$.items[?(@.key == 'legal.termsOfUse.p1')].locked").value(true))
            .andExpect(jsonPath("$.items[?(@.key == 'validation.required')].locked").value(false));
    }

    @Test
    void spreadsheetExportsEveryKeyAndImportUpdatesOnlyExistingOnes() throws Exception {
        byte[] exported = mvc.perform(get(EXPORT_PATH).with(admin()))
            .andExpect(status().isOk())
            .andExpect(header().string(HttpHeaders.CONTENT_TYPE, TranslationSpreadsheet.CONTENT_TYPE))
            .andReturn()
            .getResponse()
            .getContentAsByteArray();
        assertThat(TranslationSpreadsheet.read(new ByteArrayInputStream(exported))).extracting(TranslationRow::key)
            .contains("validation.required", "common.close");

        mvc.perform(
            importFile(
                TranslationSpreadsheetTest.sheet(
                    new String[] {
                        "key",
                        "pl",
                        "en"
                    },
                    new String[] {
                        "validation.required",
                        "Wymagane",
                        "Required"
                    },
                    new String[] {
                        "new.key",
                        "Nowy",
                        "New"
                    }
                )
            )
        )
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value(MessageKeys.TRANSLATION_IMPORT_REJECTED))
            .andExpect(jsonPath("$.args.count").value(1))
            .andExpect(jsonPath("$.args.rejections[0].code").value(MessageKeys.TRANSLATION_IMPORT_UNKNOWN_KEY))
            .andExpect(jsonPath("$.args.rejections[0].row").value(3))
            .andExpect(jsonPath("$.args.rejections[0].key").value("new.key"));
        mvc.perform(get("/api/translations/en"))
            .andExpect(jsonPath("$.entries['validation.required']").value("This field is required."))
            .andExpect(jsonPath("$.entries['new.key']").doesNotExist());

        mvc.perform(
            importFile(
                TranslationSpreadsheetTest.sheet(
                    new String[] {
                        "key",
                        "pl",
                        "en"
                    },
                    new String[] {
                        "validation.required",
                        "Wymagane",
                        "Required"
                    },
                    new String[] {
                        "common.close",
                        "Zamknij",
                        "Close"
                    }
                )
            )
        )
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.updated").value(1))
            .andExpect(jsonPath("$.unchanged").value(1));
        mvc.perform(get("/api/translations/pl"))
            .andExpect(jsonPath("$.entries['validation.required']").value("Wymagane"));

        mvc.perform(importFile(exported)).andExpect(status().isOk()).andExpect(jsonPath("$.updated").value(1));
        mvc.perform(get("/api/admin/translations").with(admin()))
            .andExpect(
                jsonPath("$.items[?(@.key == 'validation.required')].translations[?(@.customized == true)]").isEmpty()
            );
    }

    private static RequestBuilder importFile(byte[] content) {
        return multipart(IMPORT_PATH)
            .file(new MockMultipartFile("file", "translations.xlsx", TranslationSpreadsheet.CONTENT_TYPE, content))
            .with(admin())
            .with(csrf());
    }

    private static RequestBuilder update(String path, String language, String text) {
        return put(path + "/" + language).with(admin())
            .with(csrf())
            .contentType(MediaType.APPLICATION_JSON)
            .content("{\"text\":\"" + text + "\"}");
    }
}
