package com.vertyll.festival.shop.order;

import java.util.Optional;

import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

interface OrderRepository extends MongoRepository<OrderDocument, ObjectId> {

    Optional<OrderDocument> findByCustomerIdAndIdempotencyKey(String customerId, String idempotencyKey);
}
