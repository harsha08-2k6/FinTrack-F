package com.spendwise.auth.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.spendwise.auth.entity.AccountStatus;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class RegistrationResponse {

    private Long userId;
    private String email;
    private String role;
    private AccountStatus accountStatus;
    private String message;
    private String employeeId;
    private String managerId;

    public RegistrationResponse() {}

    public RegistrationResponse(Long userId, String email, String role, AccountStatus accountStatus, String message) {
        this.userId = userId;
        this.email = email;
        this.role = role;
        this.accountStatus = accountStatus;
        this.message = message;
    }

    public RegistrationResponse(Long userId, String email, String role, AccountStatus accountStatus, String message, String employeeId, String managerId) {
        this.userId = userId;
        this.email = email;
        this.role = role;
        this.accountStatus = accountStatus;
        this.message = message;
        this.employeeId = employeeId;
        this.managerId = managerId;
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public AccountStatus getAccountStatus() { return accountStatus; }
    public void setAccountStatus(AccountStatus accountStatus) { this.accountStatus = accountStatus; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }

    public String getManagerId() { return managerId; }
    public void setManagerId(String managerId) { this.managerId = managerId; }
}
