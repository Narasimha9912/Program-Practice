package com.practice.platform.controller;

import com.practice.platform.service.ProgressService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class ProgressController {

    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @PostMapping("/progress/toggle")
    public ResponseEntity<Map<String, Object>> toggleProgress(@RequestBody Map<String, Object> body) {
        int userId = body.get("userId") instanceof Number n ? n.intValue() : 1;
        int questionId = body.get("questionId") instanceof Number n ? n.intValue() : 0;
        Boolean explicit = body.get("completed") instanceof Boolean b ? b : null;

        boolean completed = progressService.toggle(userId, questionId, explicit);
        return ResponseEntity.ok(Map.of(
                "userId", userId,
                "questionId", questionId,
                "completed", completed
        ));
    }

    @PostMapping("/reset-progress")
    public ResponseEntity<Map<String, Object>> resetProgress(@RequestBody Map<String, Object> body) {
        int userId = body.get("userId") instanceof Number n ? n.intValue() : 1;
        progressService.resetForUser(userId);
        return ResponseEntity.ok(Map.of("reset", true, "userId", userId));
    }
}
