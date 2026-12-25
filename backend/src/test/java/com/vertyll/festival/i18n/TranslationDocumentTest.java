package com.vertyll.festival.i18n;

import java.time.Instant;

import org.junit.jupiter.api.Test;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.entry;

class TranslationDocumentTest {

    @Test
    void aNewDefaultReplacesOnlyTheLanguageNobodyHasWordedDifferently() {
        TranslationDocument greeting = document("greeting", new LocalizedText("", "Hi {name}"))
            .customize(Language.PL, "Cześć {name}", Instant.EPOCH);

        TranslationDocument refreshed = greeting.withDefaults(new LocalizedText("", "Hello {name}"));

        assertThat(refreshed.messages()).isEqualTo(new LocalizedText("Cześć {name}", "Hello {name}"));
        assertThat(refreshed.customizedLanguages()).containsExactly("pl");
    }

    @Test
    void aTextThatBecomesLockedLosesItsChange() {
        LocalizedText defaults = new LocalizedText("Regulamin", "Terms");
        TranslationDocument terms =
                document("legal.termsOfUse.p1", defaults).customize(Language.PL, "Inny", Instant.EPOCH);

        assertThat(terms.withDefaults(defaults).messages()).isEqualTo(defaults);
    }

    @Test
    void aTextIsOutdatedOnceItsDefaultHasChangedUntilItIsKeptOrGivenUp() {
        TranslationDocument outdated =
                document("save", new LocalizedText("Zapisz", "Save")).customize(Language.PL, "Zachowaj", Instant.EPOCH)
                    .withDefaults(new LocalizedText("Zapisz zmiany", "Save changes"));

        assertThat(outdated.outdatedLanguages()).containsExactly(entry("pl", "Zapisz"));

        TranslationDocument kept = outdated.customize(Language.PL, "Zachowaj", Instant.EPOCH);
        assertThat(kept.outdatedLanguages()).isEmpty();
        assertThat(kept.customizedLanguages()).containsExactly("pl");

        TranslationDocument givenUp = outdated.reset(Language.PL, Instant.EPOCH);
        assertThat(givenUp.messages().pl()).isEqualTo("Zapisz zmiany");
        assertThat(givenUp.customizedLanguages()).isEmpty();
    }

    @Test
    void aTextTheNewDefaultSaysTooIsNoLongerCustomized() {
        TranslationDocument save =
                document("save", new LocalizedText("Zapisz", "Save")).customize(Language.PL, "Zachowaj", Instant.EPOCH)
                    .withDefaults(new LocalizedText("Zachowaj", "Save"));

        assertThat(save.customizedLanguages()).isEmpty();
    }

    @Test
    void aDocumentFromBeforeOverriddenDefaultsStartsFromThePresentOne() {
        LocalizedText defaults = new LocalizedText("Zapisz", "Save");
        TranslationDocument old = TranslationDocument
            .stored("save", new LocalizedText("Zachowaj", "Save"), defaults, null, Instant.EPOCH);

        assertThat(old.customizedLanguages()).containsExactly("pl");
        assertThat(old.outdatedLanguages()).isEmpty();
        assertThat(old.withDefaults(new LocalizedText("Zapisz zmiany", "Save")).outdatedLanguages())
            .containsExactly(entry("pl", "Zapisz"));
    }

    @Test
    void theParametersOfEitherLanguageAreKnown() {
        assertThat(document("greeting", new LocalizedText("", "Hi {name}")).placeholders()).containsExactly("{name}");
    }

    private static TranslationDocument document(String key, LocalizedText defaults) {
        return new TranslationDocument(key, defaults, Instant.EPOCH);
    }
}
