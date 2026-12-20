package com.practice.platform.model;

public class Progress {
    private int id;
    private int userId;
    private int questionId;
    private boolean completed;
    private String completedAt;

    public Progress() {}

    public Progress(int userId, int questionId, boolean completed) {
        this.userId = userId;
        this.questionId = questionId;
        this.completed = completed;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }

    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }

    public int getQuestionId() { return questionId; }
    public void setQuestionId(int questionId) { this.questionId = questionId; }

    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }

    public String getCompletedAt() { return completedAt; }
    public void setCompletedAt(String completedAt) { this.completedAt = completedAt; }
}
