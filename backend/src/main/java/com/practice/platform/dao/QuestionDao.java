package com.practice.platform.dao;

import com.practice.platform.model.Question;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.jdbc.support.KeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Repository
public class QuestionDao {

    private final JdbcTemplate jdbcTemplate;

    public QuestionDao(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    private Question mapRow(ResultSet rs, int rowNum) throws SQLException {
        Question q = new Question();
        q.setId(rs.getInt("id"));
        q.setCategoryId(rs.getInt("category_id"));
        q.setCategoryName(rs.getString("category_name"));
        q.setTitle(rs.getString("title"));
        q.setDifficulty(rs.getString("difficulty"));
        q.setDescription(rs.getString("description"));
        q.setSampleInput(rs.getString("sample_input"));
        q.setSampleOutput(rs.getString("sample_output"));
        q.setHint(rs.getString("hint"));
        q.setSolution(rs.getString("solution"));
        q.setCompleted(rs.getBoolean("completed"));
        q.setCompletedAt(rs.getString("completed_at"));
        q.setCreatedAt(rs.getString("created_at"));
        q.setUpdatedAt(rs.getString("updated_at"));
        return q;
    }

    public List<Question> findAll(int userId, String search, Integer categoryId, String difficulty, String status) {
        StringBuilder sql = new StringBuilder("""
            SELECT
                q.id, q.category_id, c.name AS category_name, q.title, q.difficulty,
                q.description, q.sample_input, q.sample_output, q.hint, q.solution,
                COALESCE(p.completed, FALSE) AS completed,
                p.completed_at, q.created_at, q.updated_at
            FROM questions q
            JOIN categories c ON c.id = q.category_id
            LEFT JOIN progress p ON p.question_id = q.id AND p.user_id = ?
            WHERE 1 = 1
            """);

        List<Object> params = new ArrayList<>();
        params.add(userId);

        if (categoryId != null && categoryId > 0) {
            sql.append(" AND q.category_id = ?");
            params.add(categoryId);
        }
        if (difficulty != null && !difficulty.isBlank() && !"All".equalsIgnoreCase(difficulty)) {
            sql.append(" AND q.difficulty = ?");
            params.add(difficulty);
        }
        if ("completed".equalsIgnoreCase(status)) {
            sql.append(" AND COALESCE(p.completed, FALSE) = TRUE");
        } else if ("remaining".equalsIgnoreCase(status)) {
            sql.append(" AND COALESCE(p.completed, FALSE) = FALSE");
        }
        if (search != null && !search.isBlank()) {
            String like = "%" + search.trim().toLowerCase() + "%";
            sql.append(" AND (LOWER(q.title) LIKE ? OR LOWER(q.description) LIKE ? OR LOWER(c.name) LIKE ?)");
            params.add(like);
            params.add(like);
            params.add(like);
        }

        sql.append(" ORDER BY q.category_id ASC, q.id ASC");
        return jdbcTemplate.query(sql.toString(), this::mapRow, params.toArray());
    }

    public Optional<Question> findById(int id, int userId) {
        String sql = """
            SELECT
                q.id, q.category_id, c.name AS category_name, q.title, q.difficulty,
                q.description, q.sample_input, q.sample_output, q.hint, q.solution,
                COALESCE(p.completed, FALSE) AS completed,
                p.completed_at, q.created_at, q.updated_at
            FROM questions q
            JOIN categories c ON c.id = q.category_id
            LEFT JOIN progress p ON p.question_id = q.id AND p.user_id = ?
            WHERE q.id = ?
            """;
        List<Question> results = jdbcTemplate.query(sql, this::mapRow, userId, id);
        return results.stream().findFirst();
    }

    public int create(Question q) {
        String sql = """
            INSERT INTO questions (category_id, title, difficulty, description, sample_input, sample_output, hint, solution)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """;
        KeyHolder keyHolder = new GeneratedKeyHolder();
        jdbcTemplate.update(connection -> {
            PreparedStatement ps = connection.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS);
            ps.setInt(1, q.getCategoryId());
            ps.setString(2, q.getTitle());
            ps.setString(3, q.getDifficulty());
            ps.setString(4, q.getDescription());
            ps.setString(5, q.getSampleInput() == null ? "" : q.getSampleInput());
            ps.setString(6, q.getSampleOutput() == null ? "" : q.getSampleOutput());
            ps.setString(7, q.getHint() == null ? "" : q.getHint());
            ps.setString(8, q.getSolution());
            return ps;
        }, keyHolder);
        Number key = keyHolder.getKey();
        return key == null ? 0 : key.intValue();
    }

    public int update(int id, Question q) {
        String sql = """
            UPDATE questions
            SET category_id = ?, title = ?, difficulty = ?, description = ?,
                sample_input = ?, sample_output = ?, hint = ?, solution = ?
            WHERE id = ?
            """;
        return jdbcTemplate.update(sql,
                q.getCategoryId(),
                q.getTitle(),
                q.getDifficulty(),
                q.getDescription(),
                q.getSampleInput() == null ? "" : q.getSampleInput(),
                q.getSampleOutput() == null ? "" : q.getSampleOutput(),
                q.getHint() == null ? "" : q.getHint(),
                q.getSolution(),
                id);
    }

    public int delete(int id) {
        return jdbcTemplate.update("DELETE FROM questions WHERE id = ?", id);
    }

    public int countAll() {
        Integer count = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM questions", Integer.class);
        return count == null ? 0 : count;
    }
}
