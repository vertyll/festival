package com.vertyll.festival.common;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;

import static org.assertj.core.api.Assertions.assertThat;

class ProblemsTest {

    private static final String HEADING = "## ";

    @Test
    void aKindOfProblemHasTheAddressOfItsDescription() {
        ProblemDetail problem = Problems.of(ErrorCode.CATEGORY_PARENT_NOT_FOUND);

        assertThat(problem.getType())
            .hasToString("https://github.com/vertyll/festival/blob/main/docs/problems.md#category-parent-not-found");
        assertThat(problem.getTitle()).isEqualTo("Category parent not found");
    }

    @Test
    void whatTheStatusSaysHasNoTypeOfItsOwn() {
        ProblemDetail problem = Problems.ofStatus(HttpStatus.NOT_FOUND);

        assertThat(problem.getType()).isNull();
        assertThat(problem.getTitle()).isEqualTo("Not Found");
    }

    @Test
    void everyKindOfProblemIsDescribed() throws IOException {
        List<String> described = Files.readAllLines(Path.of("../docs/problems.md"))
            .stream()
            .filter(line -> line.startsWith(HEADING))
            .map(line -> line.substring(HEADING.length()))
            .toList();

        assertThat(described)
            .containsExactlyInAnyOrderElementsOf(Arrays.stream(ErrorCode.values()).map(Problems::titleOf).toList());
    }
}
