package com.vertyll.festival.config;

import org.bson.Document;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.mongodb.core.MongoTemplate;

import com.vertyll.festival.IntegrationTest;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalStateException;

@IntegrationTest
class CollectionNamesIT {

    private static final String OLD = "sponsors";
    private static final String CURRENT = "sponsor";

    @Autowired
    MongoTemplate mongo;

    @AfterEach
    void dropBothNames() {
        mongo.dropCollection(OLD);
        mongo.dropCollection(CURRENT);
    }

    @Test
    void aCollectionUnderItsOldNameMovesToTheNewOneWithItsDocuments() {
        mongo.dropCollection(CURRENT);
        mongo.getCollection(OLD).insertOne(new Document("name", "Sponsor"));

        new CollectionNames(mongo).converge();
        new CollectionNames(mongo).converge();

        assertThat(mongo.collectionExists(OLD)).isFalse();
        assertThat(mongo.getCollection(CURRENT).countDocuments()).isOne();
    }

    @Test
    void anEmptyCollectionUnderTheNewNameGivesWayToTheOldOne() {
        mongo.createCollection(CURRENT);
        mongo.getCollection(OLD).insertOne(new Document("name", "Sponsor"));

        new CollectionNames(mongo).converge();

        assertThat(mongo.collectionExists(OLD)).isFalse();
        assertThat(mongo.getCollection(CURRENT).countDocuments()).isOne();
    }

    @Test
    void documentsUnderBothNamesStopTheStart() {
        mongo.getCollection(OLD).insertOne(new Document("name", "Old"));
        mongo.getCollection(CURRENT).insertOne(new Document("name", "New"));

        assertThatIllegalStateException().isThrownBy(() -> new CollectionNames(mongo).converge())
            .withMessageContaining(OLD)
            .withMessageContaining(CURRENT);
    }
}
