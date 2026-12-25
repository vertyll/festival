package com.vertyll.festival.i18n;

import java.time.Instant;

import org.junit.jupiter.api.Test;

import com.vertyll.festival.common.LocalizedText;

import static org.assertj.core.api.Assertions.assertThat;

class TranslationDocumentTest {

    @Test
    void aNewDefaultReplacesOnlyTheLanguageNobodyHasWordedDifferently() {
        TranslationDocument greeting = document("greeting", new LocalizedText("", "Hi {name}"))
            .customize(new LocalizedText("Cześć {name}", "Hi {name}"), Instant.EPOCH);

        TranslationDocument refreshed = greeting.withDefaults(new LocalizedText("", "Hello {name}"));

        assertThat(refreshed.messages()).isEqualTo(new LocalizedText("Cześć {name}", "Hello {name}"));
        assertThat(refreshed.customized()).isTrue();
    }

    @Test
    void aTextThatBecomesLockedLosesItsChange() {
        LocalizedText defaults = new LocalizedText("Regulamin", "Terms");
        TranslationDocument terms =
                document("legal.termsOfUse.p1", defaults).customize(new LocalizedText("Inny", "Other"), Instant.EPOCH);

        assertThat(terms.withDefaults(defaults).messages()).isEqualTo(defaults);
    }

    @Test
    void theParametersOfEitherLanguageAreKnown() {
        assertThat(document("greeting", new LocalizedText("", "Hi {name}")).placeholders()).containsExactly("{name}");
    }

    private static TranslationDocument document(String key, LocalizedText defaults) {
        return new TranslationDocument(key, defaults, defaults, false, Instant.EPOCH);
    }
}
