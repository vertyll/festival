package com.vertyll.festival.shop.order;

import org.bson.types.ObjectId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.repository.MongoRepository;

interface OrderRepository extends MongoRepository<OrderDocument, ObjectId> {

    Page<OrderDocument> findByCustomerId(String customerId, Pageable pageable);
}
