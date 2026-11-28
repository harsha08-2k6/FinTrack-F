package com.spendwise.auth.dto;

import jakarta.validation.constraints.NotBlank;

public class CreatePasswordRequest {

    @NotBlank(message = "Password setup token is required")
    private String token;

    @NotBlank(message = "New password is required")
    private String newPassword;

    private String confirmPassword;

    public CreatePasswordRequest() {}

    public CreatePasswordRequest(String token, String newPassword, String confirmPassword) {
        this.token = token;
        this.newPassword = newPassword;
        this.confirmPassword = confirmPassword;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getNewPassword() { return newPassword; }
    public void setNewPassword(String newPassword) { this.newPassword = newPassword; }

    public String getConfirmPassword() { return confirmPassword; }
    public void setConfirmPassword(String confirmPassword) { this.confirmPassword = confirmPassword; }
}
