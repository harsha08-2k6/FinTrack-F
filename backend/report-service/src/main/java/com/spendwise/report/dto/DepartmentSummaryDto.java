package com.spendwise.report.dto;

import java.math.BigDecimal;
import java.util.Map;

public class DepartmentSummaryDto {

    private Long departmentId;
    private String departmentName;
    private String month;
    private BigDecimal allocatedBudget;
    private BigDecimal totalApprovedExpenses;
    private BigDecimal remainingBudget;
    private BigDecimal budgetUtilizationPercentage;
    private long totalTransactionsCount;
    private long pendingCount;
    private long approvedCount;
    private long rejectedCount;
    private String budgetStatus; // WITHIN_BUDGET, WARNING_80_PERCENT, BUDGET_EXCEEDED
    private Map<String, BigDecimal> categoryExpenses;

    public DepartmentSummaryDto() {}

    public Long getDepartmentId() { return departmentId; }
    public void setDepartmentId(Long departmentId) { this.departmentId = departmentId; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }

    public BigDecimal getAllocatedBudget() { return allocatedBudget; }
    public void setAllocatedBudget(BigDecimal allocatedBudget) { this.allocatedBudget = allocatedBudget; }

    public BigDecimal getTotalApprovedExpenses() { return totalApprovedExpenses; }
    public void setTotalApprovedExpenses(BigDecimal totalApprovedExpenses) { this.totalApprovedExpenses = totalApprovedExpenses; }

    public BigDecimal getRemainingBudget() { return remainingBudget; }
    public void setRemainingBudget(BigDecimal remainingBudget) { this.remainingBudget = remainingBudget; }

    public BigDecimal getBudgetUtilizationPercentage() { return budgetUtilizationPercentage; }
    public void setBudgetUtilizationPercentage(BigDecimal budgetUtilizationPercentage) { this.budgetUtilizationPercentage = budgetUtilizationPercentage; }

    public long getTotalTransactionsCount() { return totalTransactionsCount; }
    public void setTotalTransactionsCount(long totalTransactionsCount) { this.totalTransactionsCount = totalTransactionsCount; }

    public long getPendingCount() { return pendingCount; }
    public void setPendingCount(long pendingCount) { this.pendingCount = pendingCount; }

    public long getApprovedCount() { return approvedCount; }
    public void setApprovedCount(long approvedCount) { this.approvedCount = approvedCount; }

    public long getRejectedCount() { return rejectedCount; }
    public void setRejectedCount(long rejectedCount) { this.rejectedCount = rejectedCount; }

    public String getBudgetStatus() { return budgetStatus; }
    public void setBudgetStatus(String budgetStatus) { this.budgetStatus = budgetStatus; }

    public Map<String, BigDecimal> getCategoryExpenses() { return categoryExpenses; }
    public void setCategoryExpenses(Map<String, BigDecimal> categoryExpenses) { this.categoryExpenses = categoryExpenses; }
}
