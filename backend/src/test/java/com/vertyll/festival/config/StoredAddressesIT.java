package com.vertyll.festival.config;

import java.util.Objects;

import org.bson.Document;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;

import com.vertyll.festival.IntegrationTest;

import static org.assertj.core.api.Assertions.assertThat;

@IntegrationTest
class StoredAddressesIT {

    private static final String ADDRESSES = "shipping_address";
    private static final String CUSTOMER = "customer-of-an-earlier-release";

    @Autowired
    MongoTemplate mongo;

    @AfterEach
    void dropTheAddress() {
        mongo.getCollection(ADDRESSES).deleteOne(new Document("_id", CUSTOMER));
    }

    @Test
    void anAddressOfAnEarlierReleaseGetsTheFieldsOfThisOne() {
        assertThat(converged("Anna Maria Nowak", "Polska")).isEqualTo(
            new Document("email", "anna@example.com").append("city", "Gdańsk")
                .append("firstName", "Anna Maria")
                .append("lastName", "Nowak")
                .append("street", "Długa 1")
                .append("zip", "80-001")
                .append("countryCode", "PL")
        );
    }

    @Test
    void aCountryNobodyKnowsKeepsItsWords() {
        assertThat(converged("Anna", "Atlantis")).containsEntry("firstName", "")
            .containsEntry("lastName", "Anna")
            .containsEntry("countryCode", StoredAddresses.UNKNOWN_COUNTRY)
            .containsEntry("country", "Atlantis");
    }

    private Document converged(String name, String country) {
        Document old = new Document("name", name).append("email", "anna@example.com")
            .append("streetAddress", "Długa 1")
            .append("postalCode", "80-001")
            .append("city", "Gdańsk")
            .append("country", country);
        mongo.getCollection(ADDRESSES).insertOne(new Document("_id", CUSTOMER).append("details", old));

        new StoredAddresses(mongo).converge();
        new StoredAddresses(mongo).converge();

        Document stored = mongo.getCollection(ADDRESSES).find(new Document("_id", CUSTOMER)).first();
        return Objects.requireNonNull(stored, "the address is still there").get("details", Document.class);
    }
}
