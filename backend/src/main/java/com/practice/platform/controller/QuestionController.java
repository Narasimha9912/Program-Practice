package com.practice.platform.controller;

import com.practice.platform.model.Question;
import com.practice.platform.service.QuestionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/questions")
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @GetMapping
    public List<Question> listQuestions(
            @RequestParam(defaultValue = "1") int userId,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Integer categoryId,
            @RequestParam(required = false) String difficulty,
            @RequestParam(defaultValue = "all") String status
    ) {
        return questionService.findAll(userId, search, categoryId, difficulty, status);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getQuestion(
            @PathVariable int id,
            @RequestParam(defaultValue = "1") int userId
    ) {
        return questionService.findById(id, userId)
                .<ResponseEntity<?>>map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Question not found.")));
    }

    @PostMapping
    public ResponseEntity<?> createQuestion(
            @Valid @RequestBody Question question,
            @RequestParam(defaultValue = "1") int userId
    ) {
        try {
            Question created = questionService.create(question, userId);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateQuestion(
            @PathVariable int id,
            @Valid @RequestBody Question question,
            @RequestParam(defaultValue = "1") int userId
    ) {
        try {
            return questionService.update(id, question, userId)
                    .<ResponseEntity<?>>map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body(Map.of("error", "Question not found.")));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteQuestion(@PathVariable int id) {
        if (!questionService.delete(id)) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Question not found."));
        }
        return ResponseEntity.ok(Map.of("deleted", true, "id", id));
    }
}
