package com.practice.platform.service;

import com.practice.platform.dao.CategoryDao;
import com.practice.platform.model.Category;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryDao categoryDao;

    public CategoryService(CategoryDao categoryDao) {
        this.categoryDao = categoryDao;
    }

    public List<Category> getAllCategories(int userId) {
        return categoryDao.findAllWithProgress(userId);
    }
}
