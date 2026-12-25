package com.vertyll.festival.catalog.category;

import java.time.Clock;
import java.util.List;

import org.bson.types.ObjectId;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.NotFoundException;
import com.vertyll.festival.common.ObjectReference;
import com.vertyll.festival.common.Reference;

import lombok.RequiredArgsConstructor;

import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository repository;
    private final MongoTemplate mongo;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    public boolean exists(ObjectId id) {
        return repository.existsById(id);
    }

    public List<Reference> pathTo(ObjectId categoryId, Language language) {
        return tree().pathTo(categoryId, language);
    }

    List<CategoryResponse> findAll(Language language) {
        CategoryTree tree = tree();
        return repository.findAll(Sort.by(LocalizedText.fieldPath("name", language)))
            .stream()
            .map(category -> CategoryResponse.of(category, tree, language))
            .toList();
    }

    CategoryFormResponse findForForm(ObjectId id, Language language) {
        return CategoryFormResponse.of(get(id), tree(), language);
    }

    CategoryFormResponse create(CategoryRequest request, Language language) {
        ObjectId id = new ObjectId();
        tree().validateParent(id, ObjectReference.idOf(request.parent()));
        CategoryDocument saved = repository.insert(CategoryDocument.create(id, request, clock.instant()));
        return CategoryFormResponse.of(saved, tree(), language);
    }

    CategoryFormResponse update(ObjectId id, CategoryRequest request, Language language) {
        CategoryDocument current = get(id);
        tree().validateParent(id, ObjectReference.idOf(request.parent()));
        CategoryDocument saved = repository.save(current.update(request, clock.instant()));
        return CategoryFormResponse.of(saved, tree(), language);
    }

    void delete(ObjectId id) {
        CategoryDocument current = get(id);
        mongo.updateMulti(query(where("parentId").is(id)), new Update().unset("parentId"), CategoryDocument.class);
        repository.delete(current);
        events.publishEvent(new CategoryDeletedEvent(id));
    }

    private CategoryTree tree() {
        return CategoryTree.of(repository.findAll());
    }

    private CategoryDocument get(ObjectId id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException(MessageKeys.CATEGORY_NOT_FOUND));
    }

}
