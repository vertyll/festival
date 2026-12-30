package com.vertyll.festival.lineup.artist;

import java.nio.charset.StandardCharsets;

import org.bson.types.ObjectId;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import com.vertyll.festival.IntegrationTest;
import com.vertyll.festival.common.ErrorCode;
import com.vertyll.festival.common.MessageKeys;

import com.jayway.jsonpath.JsonPath;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import static com.vertyll.festival.TestUsers.admin;

@IntegrationTest
class LineupIT {

    @Autowired
    MockMvc mvc;

    @Test
    void artistCannotPlayOnUnknownStage() throws Exception {
        mvc.perform(asAdmin(post("/admin/artists")).content(artist(new ObjectId().toHexString())))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value(ErrorCode.ARTIST_STAGE_NOT_FOUND.key()));
    }

    @Test
    void deletingStageDetachesItsArtists() throws Exception {
        String stage = createdId(
            post("/admin/stages"),
            "{\"translations\":[{\"language\":\"pl\",\"name\":\"Scena\"},{\"language\":\"en\",\"name\":\"Stage\"}]}"
        );
        String artist = createdId(post("/admin/artists"), artist(stage));

        mvc.perform(asAdmin(delete("/admin/stages/" + stage))).andExpect(status().isNoContent());

        mvc.perform(asAdmin(get("/admin/artists/" + artist)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.concert.stage").isEmpty())
            .andExpect(jsonPath("$.concert.time").value("21:00"));
        mvc.perform(get("/artists/" + artist)).andExpect(status().isOk());
    }

    @ParameterizedTest
    @ValueSource(
        strings = {
            "{\"translations\": []}",
            "{\"name\": null, \"translations\": [], \"images\": null, \"concert\": null}"
        }
    )
    void aRequiredFieldLeftOutOrNullIsNamed(String body) throws Exception {
        mvc.perform(asAdmin(post("/admin/artists")).content(body))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors.name.code").value(MessageKeys.REQUIRED))
            .andExpect(jsonPath("$.errors.images.code").value(MessageKeys.REQUIRED))
            .andExpect(jsonPath("$.errors.concert.code").value(MessageKeys.REQUIRED));
    }

    @Test
    void anOptionalFieldMayBeLeftOutAsItMayBeNull() throws Exception {
        mvc.perform(
            asAdmin(post("/admin/artists"))
                .content("{\"name\": \"Artysta\", \"translations\": [], \"images\": [], \"concert\": {}}")
        ).andExpect(status().isCreated());
    }

    @Test
    void anEmptyEntryOfAListIsRefusedByItsPlace() throws Exception {
        mvc.perform(asAdmin(post("/admin/stages")).content("{\"translations\": [null]}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.errors['translations[0]'].code").value(MessageKeys.REQUIRED));
    }

    private String createdId(MockHttpServletRequestBuilder request, String body) {
        MvcTestResult result = MockMvcTester.create(mvc).perform(asAdmin(request).content(body));
        assertThat(result).hasStatus(HttpStatus.CREATED);
        return JsonPath.read(new String(result.getResponse().getContentAsByteArray(), StandardCharsets.UTF_8), "$.id");
    }

    private static String artist(String stageId) {
        return """
                {"name": "Artysta", "translations": [], "images": [],
                 "concert": {"stage": {"id": "%s"}, "date": "2027-07-01", "time": "21:00"}}
                """.formatted(stageId);
    }

    private static MockHttpServletRequestBuilder asAdmin(MockHttpServletRequestBuilder request) {
        return request.with(admin()).with(csrf()).contentType(MediaType.APPLICATION_JSON);
    }
}
