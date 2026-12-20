package com.practice.platform.controller;

import com.practice.platform.dao.UserDao;
import com.practice.platform.model.User;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserDao userDao;

    public UserController(UserDao userDao) {
        this.userDao = userDao;
    }

    @GetMapping
    public List<User> listUsers() {
        return userDao.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody Map<String, String> body) {
        String name = body.getOrDefault("name", "").trim();
        String email = body.getOrDefault("email", "").trim().toLowerCase();
        if (name.length() < 2 || !email.contains("@")) {
            return ResponseEntity.badRequest().body(Map.of("error", "Valid name and email are required."));
        }
        int id = userDao.create(name, email);
        return userDao.findById(id)
                .<ResponseEntity<?>>map(u -> ResponseEntity.status(HttpStatus.CREATED).body(u))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(Map.of("error", "Failed to create student profile.")));
    }
}
