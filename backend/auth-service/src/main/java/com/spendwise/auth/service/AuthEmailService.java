package com.spendwise.auth.service;

public interface AuthEmailService {

    void sendPasswordResetEmailAsync(String recipientEmail, String recipientName, String rawToken);

    void sendPasswordChangedAlertAsync(String recipientEmail, String recipientName);

    void sendAccountApprovedEmailAsync(String recipientEmail, String recipientName, String role, String departmentName, String rawToken);

    void sendAccountRejectedEmailAsync(String recipientEmail, String recipientName, String reason);
}
