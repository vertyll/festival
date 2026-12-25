package com.vertyll.festival.i18n;

import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.TreeSet;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import com.ibm.icu.text.MessagePattern;
import com.ibm.icu.text.PluralRules;

final class IcuMessages {
    private static final List<String> PLURAL_FORMS = List.of("zero", "one", "two", "few", "many", "other");

    private static final Pattern TAG = Pattern.compile("</?([A-Za-z][A-Za-z0-9]*)>");

    private IcuMessages() {
    }

    static boolean isValid(String message) {
        try {
            new MessagePattern(message);
            return true;
        } catch (IllegalArgumentException _) {
            return false;
        }
    }

    static Set<String> placeholders(String message) {
        MessagePattern pattern = new MessagePattern(message);
        Set<String> placeholders = new TreeSet<>();
        for (int index = 0; index < pattern.countParts(); index++) {
            MessagePattern.Part part = pattern.getPart(index);
            if (part.getType() == MessagePattern.Part.Type.ARG_NAME
                    || part.getType() == MessagePattern.Part.Type.ARG_NUMBER) {
                placeholders.add("{" + pattern.getSubstring(part) + "}");
            }
        }
        Matcher tags = TAG.matcher(message);
        while (tags.find()) {
            placeholders.add("<" + tags.group(1) + ">");
        }
        return placeholders;
    }

    /**
     * The forms a plural of the message must have, when it has others, such as {@code few} without {@code many} in
     * Polish; empty when every plural is right. A plural of {@code other} alone is right too: its wording does not
     * depend on the number.
     */
    static Optional<String> requiredPluralForms(String languageTag, String message) {
        MessagePattern pattern = new MessagePattern(message);
        for (int index = 0; index < pattern.countParts(); index++) {
            MessagePattern.Part part = pattern.getPart(index);
            if (part.getType() == MessagePattern.Part.Type.ARG_START && part.getArgType().hasPluralStyle()) {
                Set<String> used = formsOf(pattern, index);
                List<String> required = formsIn(languageTag, part.getArgType());
                if (!used.equals(Set.of(PluralRules.KEYWORD_OTHER)) && !used.equals(Set.copyOf(required))) {
                    return Optional.of(String.join(", ", required));
                }
            }
        }
        return Optional.empty();
    }

    private static List<String> formsIn(String languageTag, MessagePattern.ArgType plural) {
        PluralRules.PluralType type = plural == MessagePattern.ArgType.SELECTORDINAL ? PluralRules.PluralType.ORDINAL
                : PluralRules.PluralType.CARDINAL;
        Set<String> forms = PluralRules.forLocale(Locale.forLanguageTag(languageTag), type).getKeywords();
        return PLURAL_FORMS.stream().filter(forms::contains).toList();
    }

    // The forms written out in the plural that starts at the part, without exact numbers such as =0.
    private static Set<String> formsOf(MessagePattern pattern, int start) {
        Set<String> forms = new HashSet<>();
        int limit = pattern.getLimitPartIndex(start);
        int index = start + 1;
        while (index < limit) {
            MessagePattern.Part part = pattern.getPart(index);
            if (part.getType() == MessagePattern.Part.Type.ARG_SELECTOR
                    && pattern.getSubstring(part).charAt(0) != '=') {
                forms.add(pattern.getSubstring(part));
            }
            boolean nested = part.getType() == MessagePattern.Part.Type.MSG_START;
            index = (nested ? pattern.getLimitPartIndex(index) : index) + 1;
        }
        return forms;
    }
}
