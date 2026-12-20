package com.practice.platform.dao;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class ProgressDao {

    private final JdbcTemplate jdbcTemplate;

    public ProgressDao(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public boolean toggle(int userId, int questionId, Boolean explicitValue) {
        List<Boolean> existing = jdbcTemplate.query(
                "SELECT completed FROM progress WHERE user_id = ? AND question_id = ?",
                (rs, rowNum) -> rs.getBoolean("completed"),
                userId, questionId);

        boolean nextValue;
        if (existing.isEmpty()) {
            nextValue = explicitValue != null ? explicitValue : true;
            jdbcTemplate.update(
                    "INSERT INTO progress (user_id, question_id, completed, completed_at) VALUES (?, ?, ?, NOW())",
                    userId, questionId, nextValue);
        } else {
            nextValue = explicitValue != null ? explicitValue : !existing.get(0);
            jdbcTemplate.update(
                    "UPDATE progress SET completed = ?, completed_at = NOW() WHERE user_id = ? AND question_id = ?",
                    nextValue, userId, questionId);
        }
        return nextValue;
    }

    public int countCompleted(int userId) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM progress WHERE user_id = ? AND completed = TRUE",
                Integer.class, userId);
        return count == null ? 0 : count;
    }

    public List<Map<String, Object>> countByDifficulty(int userId) {
        String sql = """
            SELECT
                q.difficulty,
                COUNT(q.id) AS total,
                SUM(CASE WHEN p.completed = TRUE THEN 1 ELSE 0 END) AS completed
            FROM questions q
            LEFT JOIN progress p ON p.question_id = q.id AND p.user_id = ?
            GROUP BY q.difficulty
            ORDER BY FIELD(q.difficulty, 'Easy', 'Medium', 'Hard')
            """;
        return jdbcTemplate.queryForList(sql, userId);
    }

    public List<Map<String, Object>> findRecentCompletions(int userId, int limit) {
        String sql = """
            SELECT
                q.id AS questionId,
                q.title,
                c.name AS categoryName,
                q.difficulty,
                p.completed_at AS completedAt
            FROM progress p
            JOIN questions q ON q.id = p.question_id
            JOIN categories c ON c.id = q.category_id
            WHERE p.user_id = ? AND p.completed = TRUE
            ORDER BY p.completed_at DESC
            LIMIT ?
            """;
        return jdbcTemplate.queryForList(sql, userId, limit);
    }

    public void resetForUser(int userId) {
        jdbcTemplate.update("DELETE FROM progress WHERE user_id = ?", userId);
    }
}
