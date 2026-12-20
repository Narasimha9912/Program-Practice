package com.practice.platform.service;

import com.practice.platform.dao.CategoryDao;
import com.practice.platform.dao.QuestionDao;
import com.practice.platform.model.Question;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Service
public class QuestionService {

    private static final Set<String> VALID_DIFFICULTIES = Set.of("Easy", "Medium", "Hard");

    private final QuestionDao questionDao;
    private final CategoryDao categoryDao;

    public QuestionService(QuestionDao questionDao, CategoryDao categoryDao) {
        this.questionDao = questionDao;
        this.categoryDao = categoryDao;
    }

    public List<Question> findAll(int userId, String search, Integer categoryId, String difficulty, String status) {
        return questionDao.findAll(userId, search, categoryId, difficulty, status);
    }

    public Optional<Question> findById(int id, int userId) {
        return questionDao.findById(id, userId);
    }

    public Question create(Question question, int userId) {
        validate(question);
        int newId = questionDao.create(question);
        return questionDao.findById(newId, userId).orElseThrow();
    }

    public Optional<Question> update(int id, Question question, int userId) {
        validate(question);
        int updated = questionDao.update(id, question);
        if (updated == 0) {
            return Optional.empty();
        }
        return questionDao.findById(id, userId);
    }

    public boolean delete(int id) {
        return questionDao.delete(id) > 0;
    }

    private void validate(Question question) {
        if (!categoryDao.existsById(question.getCategoryId())) {
            throw new IllegalArgumentException("Invalid category ID.");
        }
        if (!VALID_DIFFICULTIES.contains(question.getDifficulty())) {
            throw new IllegalArgumentException("Difficulty must be Easy, Medium, or Hard.");
        }
    }
}
