package com.vertyll.festival.catalog.product;

import java.time.Clock;
import java.util.List;
import java.util.regex.Pattern;
import java.util.stream.Stream;

import org.bson.types.ObjectId;
import org.jspecify.annotations.Nullable;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.context.event.EventListener;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import com.vertyll.festival.catalog.category.CategoryDeletedEvent;
import com.vertyll.festival.catalog.category.CategoryService;
import com.vertyll.festival.common.InvalidRequestException;
import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.MongoQueries;
import com.vertyll.festival.common.NotFoundException;
import com.vertyll.festival.common.ObjectReference;
import com.vertyll.festival.common.Reference;
import com.vertyll.festival.common.SearchPatterns;
import com.vertyll.festival.common.paging.CursorPage;
import com.vertyll.festival.common.paging.PageRequest;
import com.vertyll.festival.settings.ShopProperties;
import com.vertyll.festival.settings.ShopSettingsService;

import lombok.RequiredArgsConstructor;

import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

@Service
@RequiredArgsConstructor
class ProductService {

    private final ProductRepository repository;
    private final MongoTemplate mongo;
    private final CategoryService categories;
    private final ShopSettingsService settings;
    private final ShopProperties shop;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    CursorPage<ProductCardResponse> searchCards(ProductSearch search, PageRequest page, Language language) {
        return MongoQueries.page(mongo, toQuery(search), page, ProductDocument.class)
            .map(product -> ProductCardResponse.of(product, shop.currency(), language));
    }

    /** The panel shows no description, so a product is found by its name alone. */
    CursorPage<ProductAdminResponse> searchForAdmin(@Nullable String term, PageRequest page, Language language) {
        Query query = term == null ? new Query() : query(anyContains(term, LocalizedText.fieldPaths("name").stream()));
        return MongoQueries.page(mongo, query, page, ProductDocument.class)
            .map(product -> ProductAdminResponse.of(product, shop.currency(), language));
    }

    ProductFormResponse findForForm(ObjectId id, Language language) {
        return ProductFormResponse.of(get(id), shop.currency(), language);
    }

    ProductDetailsResponse details(ObjectId id, Language language) {
        ProductDocument product = get(id);
        ObjectId categoryId = product.categoryId();
        List<Reference> categoryPath = categoryId == null ? List.of() : categories.pathTo(categoryId, language);
        return ProductDetailsResponse.of(product, settings.current(), categoryPath, shop.currency(), language);
    }

    ProductFormResponse create(ProductRequest request, Language language) {
        requireCategoryExists(ObjectReference.idOf(request.category()));
        ProductDocument product =
                ProductDocument.create(request, request.toOptions(), request.toVariants(), clock.instant());
        return ProductFormResponse.of(repository.insert(product), shop.currency(), language);
    }

    ProductFormResponse update(ObjectId id, ProductRequest request, Language language) {
        ProductDocument current = get(id);
        requireCategoryExists(ObjectReference.idOf(request.category()));
        ProductDocument product = current.update(request, request.toOptions(), request.toVariants(), clock.instant());
        return ProductFormResponse.of(repository.save(product), shop.currency(), language);
    }

    void delete(ObjectId id) {
        repository.delete(get(id));
        events.publishEvent(new ProductDeletedEvent(id));
    }

    @EventListener
    void onCategoryDeleted(CategoryDeletedEvent event) {
        mongo.updateMulti(
            query(where("categoryId").is(event.categoryId())),
            new Update().unset("categoryId"),
            ProductDocument.class
        );
    }

    private static Query toQuery(ProductSearch search) {
        Query query = new Query();
        String term = search.term();
        if (term != null) {
            query.addCriteria(
                anyContains(
                    term,
                    Stream.concat(
                        LocalizedText.fieldPaths("name").stream(),
                        LocalizedText.fieldPaths("description").stream()
                    )
                )
            );
        }
        if (!search.ids().isEmpty()) {
            query.addCriteria(where("id").in(search.ids()));
        }
        return query;
    }

    private static Criteria anyContains(String term, Stream<String> fields) {
        Pattern pattern = SearchPatterns.containsIgnoreCase(term);
        return new Criteria().orOperator(fields.map(field -> where(field).regex(pattern)).toList());
    }

    private void requireCategoryExists(@Nullable ObjectId categoryId) {
        if (categoryId != null && !categories.exists(categoryId)) {
            throw new InvalidRequestException(MessageKeys.PRODUCT_CATEGORY_NOT_FOUND);
        }
    }

    private ProductDocument get(ObjectId id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException(MessageKeys.PRODUCT_NOT_FOUND));
    }
}
