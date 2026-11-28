package com.spendwise.category.dto;

import java.time.LocalDateTime;

public class DepartmentResponse {

    private Long departmentId;
    private String departmentName;
    private String description;
    private Long managerId;
    private LocalDateTime createdAt;

    public DepartmentResponse() {}

    public DepartmentResponse(Long departmentId, String departmentName, String description, Long managerId, LocalDateTime createdAt) {
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.description = description;
        this.managerId = managerId;
        this.createdAt = createdAt;
    }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public Long getManagerId() { return managerId; }
    public void setManagerId(Long managerId) { this.managerId = managerId; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
