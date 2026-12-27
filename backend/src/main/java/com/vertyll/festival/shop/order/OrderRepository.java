package com.vertyll.festival.shop.order;

import org.bson.types.ObjectId;
import org.springframework.data.mongodb.repository.MongoRepository;

interface OrderRepository extends MongoRepository<OrderDocument, ObjectId> {
}
