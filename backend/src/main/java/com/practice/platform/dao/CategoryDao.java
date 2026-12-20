package com.practice.platform.dao;

import com.practice.platform.model.Category;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class CategoryDao {

    private final JdbcTemplate jdbcTemplate;

    public CategoryDao(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public List<Category> findAllWithProgress(int userId) {
        String sql = """
            SELECT
                c.id,
                c.name,
                c.description,
                c.display_order,
                COUNT(q.id) AS total_questions,
                SUM(CASE WHEN p.completed = TRUE THEN 1 ELSE 0 END) AS completed_questions
            FROM categories c
            LEFT JOIN questions q ON q.category_id = c.id
            LEFT JOIN progress p ON p.question_id = q.id AND p.user_id = ?
            GROUP BY c.id, c.name, c.description, c.display_order
            ORDER BY c.display_order ASC
            """;

        return jdbcTemplate.query(sql, (rs, rowNum) -> {
            Category cat = new Category();
            cat.setId(rs.getInt("id"));
            cat.setName(rs.getString("name"));
            cat.setDescription(rs.getString("description"));
            cat.setDisplayOrder(rs.getInt("display_order"));
            cat.setTotalQuestions(rs.getInt("total_questions"));
            cat.setCompletedQuestions(rs.getInt("completed_questions"));
            return cat;
        }, userId);
    }

    public boolean existsById(int id) {
        Integer count = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM categories WHERE id = ?", Integer.class, id);
        return count != null && count > 0;
    }
}
