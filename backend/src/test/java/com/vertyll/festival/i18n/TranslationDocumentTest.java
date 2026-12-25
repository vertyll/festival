package com.vertyll.festival.i18n;

import java.time.Instant;

import org.junit.jupiter.api.Test;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;

import static org.assertj.core.api.Assertions.assertThat;

class TranslationDocumentTest {

    @Test
    void aNewDefaultReplacesOnlyTheLanguageNobodyHasWordedDifferently() {
        TranslationDocument greeting = document("greeting", new LocalizedText("", "Hi {name}"))
            .customize(Language.PL, "Cześć {name}", Instant.EPOCH);

        TranslationDocument refreshed = greeting.withDefaults(new LocalizedText("", "Hello {name}"));

        assertThat(refreshed.messages()).isEqualTo(new LocalizedText("Cześć {name}", "Hello {name}"));
        assertThat(refreshed.isCustomized(Language.PL)).isTrue();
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

        assertThat(outdated.outdatedDefault(Language.PL)).isEqualTo("Zapisz");

        TranslationDocument kept = outdated.customize(Language.PL, "Zachowaj", Instant.EPOCH);
        assertThat(kept.outdatedDefault(Language.PL)).isNull();
        assertThat(kept.isCustomized(Language.PL)).isTrue();

        TranslationDocument givenUp = outdated.reset(Language.PL, Instant.EPOCH);
        assertThat(givenUp.messages().pl()).isEqualTo("Zapisz zmiany");
        assertThat(givenUp.isCustomized(Language.PL)).isFalse();
    }

    @Test
    void aTextTheNewDefaultSaysTooIsNoLongerCustomized() {
        TranslationDocument save =
                document("save", new LocalizedText("Zapisz", "Save")).customize(Language.PL, "Zachowaj", Instant.EPOCH)
                    .withDefaults(new LocalizedText("Zachowaj", "Save"));

        assertThat(save.isCustomized(Language.PL)).isFalse();
    }

    @Test
    void aDocumentFromBeforeOverriddenDefaultsStartsFromThePresentOne() {
        LocalizedText defaults = new LocalizedText("Zapisz", "Save");
        TranslationDocument old = TranslationDocument
            .stored("save", new LocalizedText("Zachowaj", "Save"), defaults, null, Instant.EPOCH);

        assertThat(old.isCustomized(Language.PL)).isTrue();
        assertThat(old.outdatedDefault(Language.PL)).isNull();
        assertThat(old.withDefaults(new LocalizedText("Zapisz zmiany", "Save")).outdatedDefault(Language.PL))
            .isEqualTo("Zapisz");
    }

    @Test
    void theParametersOfEitherLanguageAreKnown() {
        assertThat(document("greeting", new LocalizedText("", "Hi {name}")).placeholders()).containsExactly("{name}");
    }

    private static TranslationDocument document(String key, LocalizedText defaults) {
        return new TranslationDocument(key, defaults, Instant.EPOCH);
    }
}
