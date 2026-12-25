package com.vertyll.festival.lineup.stage;

import java.time.Clock;
import java.util.List;
import java.util.Optional;

import org.bson.types.ObjectId;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.LocalizedText;
import com.vertyll.festival.common.MessageKeys;
import com.vertyll.festival.common.NotFoundException;
import com.vertyll.festival.common.Reference;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StageService {

    private final StageRepository repository;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    public boolean exists(ObjectId id) {
        return repository.existsById(id);
    }

    public Optional<Reference> findReference(ObjectId id, Language language) {
        return repository.findById(id).map(stage -> Reference.of(stage.id(), stage.name(), language));
    }

    List<StageResponse> findAll(Language language) {
        return repository.findAll(Sort.by(LocalizedText.fieldPath("name", language)))
            .stream()
            .map(stage -> StageResponse.of(stage, language))
            .toList();
    }

    StageFormResponse findForForm(ObjectId id, Language language) {
        return StageFormResponse.of(get(id), language);
    }

    StageFormResponse create(StageRequest request, Language language) {
        return StageFormResponse.of(repository.insert(StageDocument.create(request, clock.instant())), language);
    }

    StageFormResponse update(ObjectId id, StageRequest request, Language language) {
        return StageFormResponse.of(repository.save(get(id).update(request, clock.instant())), language);
    }

    void delete(ObjectId id) {
        repository.delete(get(id));
        events.publishEvent(new StageDeletedEvent(id));
    }

    private StageDocument get(ObjectId id) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException(MessageKeys.STAGE_NOT_FOUND));
    }
}
