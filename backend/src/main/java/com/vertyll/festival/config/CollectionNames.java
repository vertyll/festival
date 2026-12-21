package com.vertyll.festival.config;

import java.util.Map;

import org.bson.Document;
import org.springframework.data.mongodb.core.MongoOperations;

import com.mongodb.MongoNamespace;
import com.mongodb.client.MongoCollection;
import com.mongodb.client.model.RenameCollectionOptions;

import lombok.extern.slf4j.Slf4j;

/**
 * Moves each collection an earlier release named in the plural to the singular name its document now declares.
 *
 * <p>
 * Like the indexes, the names converge at every start, so nothing needs to be recorded: a collection still under its
 * old name is renamed, and one already moved is left alone. An empty collection under the new name, which a read may
 * have created, gives way to the old one; one with documents under both names stops the start, as only a person can
 * tell which to keep.
 */
@Slf4j
final class CollectionNames {

    /** The names an earlier release used, each with the name its document declares now. */
    static final Map<String, String> RENAMED = Map.ofEntries(
        Map.entry("artists", "artist"),
        Map.entry("attributes", "attribute"),
        Map.entry("categories", "category"),
        Map.entry("orders", "order"),
        Map.entry("products", "product"),
        Map.entry("shipping_addresses", "shipping_address"),
        Map.entry("sponsors", "sponsor"),
        Map.entry("stages", "stage"),
        Map.entry("translations", "translation"),
        Map.entry("wishlist_items", "wishlist_item")
    );

    private final MongoOperations mongo;

    CollectionNames(MongoOperations mongo) {
        this.mongo = mongo;
    }

    void converge() {
        RENAMED.forEach(this::rename);
    }

    private void rename(String old, String current) {
        if (!mongo.collectionExists(old)) {
            return;
        }
        if (mongo.collectionExists(current) && mongo.getCollection(current).estimatedDocumentCount() > 0) {
            throw new IllegalStateException(
                "Both '%s' and '%s' hold documents; keep one and drop the other".formatted(old, current)
            );
        }
        MongoCollection<Document> collection = mongo.getCollection(old);
        String database = collection.getNamespace().getDatabaseName();
        collection
            .renameCollection(new MongoNamespace(database, current), new RenameCollectionOptions().dropTarget(true));
        log.info("Renamed the collection '{}' to '{}'", old, current);
    }
}
