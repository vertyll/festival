package com.vertyll.festival.config;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import org.bson.Document;
import org.bson.conversions.Bson;
import org.springframework.data.mongodb.core.MongoOperations;

import com.vertyll.festival.common.Language;

import com.mongodb.client.MongoCollection;

import lombok.extern.slf4j.Slf4j;

import static com.mongodb.client.model.Filters.eq;
import static com.mongodb.client.model.Filters.exists;
import static com.mongodb.client.model.Updates.combine;
import static com.mongodb.client.model.Updates.set;
import static com.mongodb.client.model.Updates.unset;

/**
 * Rewrites each address an earlier release stored, with one name for the person and the country in words, to the fields
 * an address has now.
 *
 * <p>
 * Like the indexes, the addresses converge at every start: one already rewritten is left alone. The last word of the
 * name becomes the last name. A country in words no language of the application has gets {@link #UNKNOWN_COUNTRY}, and
 * its words stay in the document, for a person to read.
 */
@Slf4j
final class StoredAddresses {

    /** What ISO 3166-1 leaves to its users, and the browsers name an unknown region. */
    static final String UNKNOWN_COUNTRY = "ZZ";

    /** The collections with an address, each with the field it is in. */
    private static final Map<String, String> FIELDS = Map.of("order", "shipping", "shipping_address", "details");

    private static final String OLD_NAME = "name";
    private static final String OLD_STREET = "streetAddress";
    private static final String OLD_ZIP = "postalCode";
    private static final String OLD_COUNTRY = "country";

    private final MongoOperations mongo;
    private final Map<String, String> codes = codesByName();

    StoredAddresses(MongoOperations mongo) {
        this.mongo = mongo;
    }

    void converge() {
        FIELDS.forEach(this::rewrite);
    }

    private void rewrite(String name, String field) {
        MongoCollection<Document> collection = mongo.getCollection(name);
        int rewritten = 0;
        for (Document document : collection.find(exists(field + "." + OLD_STREET)).projection(new Document(field, 1))) {
            collection.updateOne(eq(document.get("_id")), rewriting(field, document.get(field, Document.class)));
            rewritten++;
        }
        if (rewritten > 0) {
            log.info("Rewrote {} addresses in the collection '{}'", rewritten, name);
        }
    }

    private Bson rewriting(String field, Document address) {
        String prefix = field + ".";
        String person = address.getString(OLD_NAME).strip();
        int lastWord = person.lastIndexOf(' ') + 1;
        String code = codeOf(address.getString(OLD_COUNTRY));
        Bson moved = combine(
            set(prefix + "firstName", person.substring(0, lastWord).strip()),
            set(prefix + "lastName", person.substring(lastWord)),
            set(prefix + "street", address.getString(OLD_STREET)),
            set(prefix + "zip", address.getString(OLD_ZIP)),
            set(prefix + "countryCode", code),
            unset(prefix + OLD_NAME),
            unset(prefix + OLD_STREET),
            unset(prefix + OLD_ZIP)
        );
        return UNKNOWN_COUNTRY.equals(code) ? moved : combine(moved, unset(prefix + OLD_COUNTRY));
    }

    private String codeOf(String country) {
        return codes.getOrDefault(country.strip().toLowerCase(Locale.ROOT), UNKNOWN_COUNTRY);
    }

    /** The code of each country by its name in every language of the application, and by the code itself. */
    private static Map<String, String> codesByName() {
        List<Locale> languages = Arrays.stream(Language.values()).map(Language::code).map(Locale::of).toList();
        Map<String, String> codes = new HashMap<>();
        for (String code : Locale.getISOCountries()) {
            Locale country = Locale.of("", code);
            codes.put(code.toLowerCase(Locale.ROOT), code);
            languages.forEach(each -> codes.put(country.getDisplayCountry(each).toLowerCase(Locale.ROOT), code));
        }
        return Map.copyOf(codes);
    }
}
