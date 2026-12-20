package com.practice.platform.controller;

import com.practice.platform.model.DashboardStats;
import com.practice.platform.service.ProgressService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final ProgressService progressService;

    public DashboardController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping
    public DashboardStats getDashboard(@RequestParam(defaultValue = "1") int userId) {
        return progressService.getDashboardStats(userId);
    }
}
