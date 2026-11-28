package com.spendwise.auth.dto;

import com.spendwise.auth.entity.AccountStatus;

import java.time.LocalDateTime;

public class UserDto {

    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String role;
    private AccountStatus accountStatus;
    private Long departmentId;
    private String departmentName;
    private String designation;
    private String phoneNumber;
    private String employeeId;
    private Long approvedBy;
    private LocalDateTime approvedAt;
    private LocalDateTime activatedAt;
    private String rejectionReason;
    private LocalDateTime createdAt;
    private String setupUrl;

    public UserDto() {}

    public UserDto(Long id, String username, String email, String fullName, String role,
                   AccountStatus accountStatus, Long departmentId, String departmentName,
                   String designation, String phoneNumber, String employeeId,
                   Long approvedBy, LocalDateTime approvedAt, LocalDateTime activatedAt,
                   String rejectionReason, LocalDateTime createdAt) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.fullName = fullName;
        this.role = role;
        this.accountStatus = accountStatus;
        this.departmentId = departmentId;
        this.departmentName = departmentName;
        this.designation = designation;
        this.phoneNumber = phoneNumber;
        this.employeeId = employeeId;
        this.approvedBy = approvedBy;
        this.approvedAt = approvedAt;
        this.activatedAt = activatedAt;
        this.rejectionReason = rejectionReason;
        this.createdAt = createdAt;
    }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private Long id;
        private String username;
        private String email;
        private String fullName;
        private String role;
        private AccountStatus accountStatus;
        private Long departmentId;
        private String departmentName;
        private String designation;
        private String phoneNumber;
        private String employeeId;
        private Long approvedBy;
        private LocalDateTime approvedAt;
        private LocalDateTime activatedAt;
        private String rejectionReason;
        private LocalDateTime createdAt;
        private String setupUrl;

        public Builder id(Long id) { this.id = id; return this; }
        public Builder username(String username) { this.username = username; return this; }
        public Builder email(String email) { this.email = email; return this; }
        public Builder fullName(String fullName) { this.fullName = fullName; return this; }
        public Builder role(String role) { this.role = role; return this; }
        public Builder accountStatus(AccountStatus accountStatus) { this.accountStatus = accountStatus; return this; }
        public Builder departmentId(Long departmentId) { this.departmentId = departmentId; return this; }
        public Builder departmentName(String departmentName) { this.departmentName = departmentName; return this; }
        public Builder designation(String designation) { this.designation = designation; return this; }
        public Builder phoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; return this; }
        public Builder employeeId(String employeeId) { this.employeeId = employeeId; return this; }
        public Builder approvedBy(Long approvedBy) { this.approvedBy = approvedBy; return this; }
        public Builder approvedAt(LocalDateTime approvedAt) { this.approvedAt = approvedAt; return this; }
        public Builder activatedAt(LocalDateTime activatedAt) { this.activatedAt = activatedAt; return this; }
        public Builder rejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; return this; }
        public Builder createdAt(LocalDateTime createdAt) { this.createdAt = createdAt; return this; }
        public Builder setupUrl(String setupUrl) { this.setupUrl = setupUrl; return this; }

        public UserDto build() {
            UserDto dto = new UserDto(id, username, email, fullName, role, accountStatus, departmentId,
                    departmentName, designation, phoneNumber, employeeId, approvedBy, approvedAt,
                    activatedAt, rejectionReason, createdAt);
            dto.setSetupUrl(setupUrl);
            return dto;
        }
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public AccountStatus getAccountStatus() { return accountStatus; }
    public void setAccountStatus(AccountStatus accountStatus) { this.accountStatus = accountStatus; }

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getDesignation() { return designation; }
    public void setDesignation(String designation) { this.designation = designation; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }

    public Long getApprovedBy() { return approvedBy; }
    public void setApprovedBy(Long approvedBy) { this.approvedBy = approvedBy; }

    public LocalDateTime getApprovedAt() { return approvedAt; }
    public void setApprovedAt(LocalDateTime approvedAt) { this.approvedAt = approvedAt; }

    public LocalDateTime getActivatedAt() { return activatedAt; }
    public void setActivatedAt(LocalDateTime activatedAt) { this.activatedAt = activatedAt; }

    public String getRejectionReason() { return rejectionReason; }
    public void setRejectionReason(String rejectionReason) { this.rejectionReason = rejectionReason; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public String getSetupUrl() { return setupUrl; }
    public void setSetupUrl(String setupUrl) { this.setupUrl = setupUrl; }
}
