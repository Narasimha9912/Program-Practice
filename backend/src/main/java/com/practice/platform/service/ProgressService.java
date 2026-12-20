package com.practice.platform.service;

import com.practice.platform.dao.CategoryDao;
import com.practice.platform.dao.ProgressDao;
import com.practice.platform.dao.QuestionDao;
import com.practice.platform.dao.UserDao;
import com.practice.platform.model.DashboardStats;
import com.practice.platform.model.User;
import org.springframework.stereotype.Service;

@Service
public class ProgressService {

    private final ProgressDao progressDao;
    private final QuestionDao questionDao;
    private final CategoryDao categoryDao;
    private final UserDao userDao;

    public ProgressService(ProgressDao progressDao, QuestionDao questionDao, CategoryDao categoryDao, UserDao userDao) {
        this.progressDao = progressDao;
        this.questionDao = questionDao;
        this.categoryDao = categoryDao;
        this.userDao = userDao;
    }

    public boolean toggle(int userId, int questionId, Boolean explicitValue) {
        return progressDao.toggle(userId, questionId, explicitValue);
    }

    public void resetForUser(int userId) {
        progressDao.resetForUser(userId);
    }

    public DashboardStats getDashboardStats(int userId) {
        User user = userDao.findById(userId)
                .orElseGet(() -> userDao.findAll().stream().findFirst().orElse(new User(1, "Student", "", "")));

        int total = questionDao.countAll();
        int completed = progressDao.countCompleted(user.getId());
        int remaining = Math.max(0, total - completed);
        int percentage = total == 0 ? 0 : (int) Math.round((completed * 100.0) / total);

        DashboardStats stats = new DashboardStats();
        stats.setUserId(user.getId());
        stats.setUserName(user.getName());
        stats.setTotalQuestions(total);
        stats.setCompletedQuestions(completed);
        stats.setRemainingQuestions(remaining);
        stats.setProgressPercentage(percentage);
        stats.setByDifficulty(progressDao.countByDifficulty(user.getId()));
        stats.setByCategory(categoryDao.findAllWithProgress(user.getId()));
        stats.setRecentCompletions(progressDao.findRecentCompletions(user.getId(), 6));
        return stats;
    }
}
