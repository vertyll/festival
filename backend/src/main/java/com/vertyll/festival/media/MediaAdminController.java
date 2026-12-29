package com.vertyll.festival.media;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;

@RestController
@Tag(name = "Media administration", description = "The pictures of the site")
@RequestMapping("/admin/media")
@RequiredArgsConstructor
class MediaAdminController {

    private final ImageUploadService service;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Upload pictures")
    UploadResponse upload(@RequestParam("files") List<MultipartFile> files) {
        return new UploadResponse(service.upload(files));
    }

    record UploadResponse(List<String> urls) {
    }
}
