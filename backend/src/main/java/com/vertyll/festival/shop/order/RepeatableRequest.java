package com.vertyll.festival.shop.order;

import java.util.UUID;

/**
 * A request its sender may send again: the key it stays under, and a fingerprint of what it asks for, by which the same
 * key on another request is told from a repeat.
 */
record RepeatableRequest(UUID key, String fingerprint) {
}
