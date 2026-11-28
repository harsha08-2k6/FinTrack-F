package com.spendwise.auth.entity;

public enum AccountStatus {
    PENDING_APPROVAL,
    APPROVED_AWAITING_PASSWORD,
    APPROVED,
    ACTIVE,
    REJECTED,
    SUSPENDED
}
