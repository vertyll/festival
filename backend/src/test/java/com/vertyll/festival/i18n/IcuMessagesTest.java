package com.vertyll.festival.i18n;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class IcuMessagesTest {

    @Test
    void collectsArgumentsAndTags() {
        assertThat(IcuMessages.placeholders("<b>{name}</b>: {count, plural, one {# item} other {# items}}"))
            .containsExactly("<b>", "{count}", "{name}");
    }

    @Test
    void recognizesBrokenSyntax() {
        assertThat(IcuMessages.isValid("{count, plural, one {x}")).isFalse();
        assertThat(IcuMessages.isValid("{count, plural, other {# x}}")).isTrue();
    }

    @Test
    void asksForEveryPluralFormOfTheLanguageOrForOtherAlone() {
        assertThat(IcuMessages.requiredPluralForms("pl", "{count, plural, one {#} other {#}}"))
            .contains("one, few, many, other");
        assertThat(IcuMessages.requiredPluralForms("en", "{count, plural, one {#} fwe {#} other {#}}"))
            .contains("one, other");
        assertThat(IcuMessages.requiredPluralForms("pl", "{sex, select, other {{count, plural, one {#} other {#}}}}"))
            .contains("one, few, many, other");
        assertThat(IcuMessages.requiredPluralForms("en", "{place, selectordinal, one {#st} other {#th}}"))
            .contains("one, two, few, other");
        assertThat(IcuMessages.requiredPluralForms("pl", "{count, plural, =0 {none} other {(#)}}")).isEmpty();
        assertThat(IcuMessages.requiredPluralForms("pl", "{count, plural, one {#} few {#} many {#} other {#}}"))
            .isEmpty();
    }
}
