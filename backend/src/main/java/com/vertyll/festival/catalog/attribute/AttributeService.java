package com.vertyll.festival.catalog.attribute;

import java.time.Clock;
import java.util.List;

import org.bson.types.ObjectId;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.NotFoundException;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
class AttributeService {

    private final AttributeRepository repository;
    private final Clock clock;

    List<AttributeResponse> findAll(Language language) {
        return repository.findAll(Sort.by(LocalizedText.fieldPath("name", language)))
            .stream()
            .map(attribute -> AttributeResponse.of(attribute, language))
            .toList();
    }

    AttributeFormResponse findForForm(ObjectId id, Language language) {
        return AttributeFormResponse.of(get(id), language);
    }

    AttributeFormResponse create(AttributeRequest request, Language language) {
        AttributeDocument attribute = AttributeDocument.create(request.name(), request.toValues(), clock.instant());
        return AttributeFormResponse.of(repository.insert(attribute), language);
    }

    AttributeFormResponse update(ObjectId id, AttributeRequest request, Language language) {
        AttributeDocument attribute = get(id).update(request.name(), request.toValues(), clock.instant());
        return AttributeFormResponse.of(repository.save(attribute), language);
    }

    void delete(ObjectId id) {
        repository.delete(get(id));
    }

    private AttributeDocument get(ObjectId id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException(MessageKeys.ATTRIBUTE_NOT_FOUND));
    }
}
