package com.practice.platform.model;

import java.util.List;
import java.util.Map;

public class DashboardStats {
    private int userId;
    private String userName;
    private int totalQuestions;
    private int completedQuestions;
    private int remainingQuestions;
    private int progressPercentage;
    private List<Map<String, Object>> byDifficulty;
    private List<Category> byCategory;
    private List<Map<String, Object>> recentCompletions;

    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }

    public int getTotalQuestions() { return totalQuestions; }
    public void setTotalQuestions(int totalQuestions) { this.totalQuestions = totalQuestions; }

    public int getCompletedQuestions() { return completedQuestions; }
    public void setCompletedQuestions(int completedQuestions) { this.completedQuestions = completedQuestions; }

    public int getRemainingQuestions() { return remainingQuestions; }
    public void setRemainingQuestions(int remainingQuestions) { this.remainingQuestions = remainingQuestions; }

    public int getProgressPercentage() { return progressPercentage; }
    public void setProgressPercentage(int progressPercentage) { this.progressPercentage = progressPercentage; }

    public List<Map<String, Object>> getByDifficulty() { return byDifficulty; }
    public void setByDifficulty(List<Map<String, Object>> byDifficulty) { this.byDifficulty = byDifficulty; }

    public List<Category> getByCategory() { return byCategory; }
    public void setByCategory(List<Category> byCategory) { this.byCategory = byCategory; }

    public List<Map<String, Object>> getRecentCompletions() { return recentCompletions; }
    public void setRecentCompletions(List<Map<String, Object>> recentCompletions) { this.recentCompletions = recentCompletions; }
}
