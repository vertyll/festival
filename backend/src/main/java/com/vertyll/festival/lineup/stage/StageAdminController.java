package com.vertyll.festival.lineup.stage;

import jakarta.validation.Valid;

import org.bson.types.ObjectId;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.vertyll.festival.common.Language;
import com.vertyll.festival.common.ListResponse;
import com.vertyll.festival.common.paging.RequestAddress;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.headers.Header;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Stage administration", description = "The stages of the festival")
@RequestMapping("/admin/stages")
@RequiredArgsConstructor
class StageAdminController {

    private final StageService service;
    private final RequestAddress address;

    @GetMapping
    @Operation(summary = "Get the stages to change them")
    ListResponse<StageResponse> list(Language language) {
        return new ListResponse<>(service.findAll(language));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a stage to change it")
    StageFormResponse get(@PathVariable ObjectId id, Language language) {
        return service.findForForm(id, language);
    }

    @PostMapping
    @Operation(summary = "Add a stage")
    @ApiResponse(
        responseCode = "201",
        description = "Created",
        useReturnTypeSchema = true,
        headers = {
            @Header(name = HttpHeaders.LOCATION, ref = "#/components/headers/Location")
        }
    )
    ResponseEntity<StageFormResponse> create(@Valid @RequestBody StageRequest request, Language language) {
        StageFormResponse created = service.create(request, language);
        return ResponseEntity.created(address.of(created.id())).body(created);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Replace a stage")
    StageFormResponse update(@PathVariable ObjectId id, @Valid @RequestBody StageRequest request, Language language) {
        return service.update(id, request, language);
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a stage")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable ObjectId id) {
        service.delete(id);
    }
}
