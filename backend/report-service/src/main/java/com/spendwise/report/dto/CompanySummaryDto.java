package com.spendwise.report.dto;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class CompanySummaryDto {

    private String month;
    private BigDecimal totalCompanyExpenses;
    private BigDecimal totalCompanyBudget;
    private BigDecimal totalRemainingBudget;
    private BigDecimal companyBudgetUtilizationPercentage;
    private long totalTransactions;
    private long totalPendingApprovals;
    private long totalApprovedExpensesCount;
    private long totalRejectedExpensesCount;
    private List<DepartmentSummaryDto> departmentSummaries;
    private List<String> topSpendingDepartments;
    private List<String> budgetExceededDepartments;
    private Map<String, BigDecimal> categoryBreakdown;

    public CompanySummaryDto() {}

    public String getMonth() { return month; }
    public void setMonth(String month) { this.month = month; }

    public BigDecimal getTotalCompanyExpenses() { return totalCompanyExpenses; }
    public void setTotalCompanyExpenses(BigDecimal totalCompanyExpenses) { this.totalCompanyExpenses = totalCompanyExpenses; }

    public BigDecimal getTotalCompanyBudget() { return totalCompanyBudget; }
    public void setTotalCompanyBudget(BigDecimal totalCompanyBudget) { this.totalCompanyBudget = totalCompanyBudget; }

    public BigDecimal getTotalRemainingBudget() { return totalRemainingBudget; }
    public void setTotalRemainingBudget(BigDecimal totalRemainingBudget) { this.totalRemainingBudget = totalRemainingBudget; }

    public BigDecimal getCompanyBudgetUtilizationPercentage() { return companyBudgetUtilizationPercentage; }
    public void setCompanyBudgetUtilizationPercentage(BigDecimal companyBudgetUtilizationPercentage) { this.companyBudgetUtilizationPercentage = companyBudgetUtilizationPercentage; }

    public long getTotalTransactions() { return totalTransactions; }
    public void setTotalTransactions(long totalTransactions) { this.totalTransactions = totalTransactions; }

    public long getTotalPendingApprovals() { return totalPendingApprovals; }
    public void setTotalPendingApprovals(long totalPendingApprovals) { this.totalPendingApprovals = totalPendingApprovals; }

    public long getTotalApprovedExpensesCount() { return totalApprovedExpensesCount; }
    public void setTotalApprovedExpensesCount(long totalApprovedExpensesCount) { this.totalApprovedExpensesCount = totalApprovedExpensesCount; }

    public long getTotalRejectedExpensesCount() { return totalRejectedExpensesCount; }
    public void setTotalRejectedExpensesCount(long totalRejectedExpensesCount) { this.totalRejectedExpensesCount = totalRejectedExpensesCount; }

    public List<DepartmentSummaryDto> getDepartmentSummaries() { return departmentSummaries; }
    public void setDepartmentSummaries(List<DepartmentSummaryDto> departmentSummaries) { this.departmentSummaries = departmentSummaries; }

    public List<String> getTopSpendingDepartments() { return topSpendingDepartments; }
    public void setTopSpendingDepartments(List<String> topSpendingDepartments) { this.topSpendingDepartments = topSpendingDepartments; }

    public List<String> getBudgetExceededDepartments() { return budgetExceededDepartments; }
    public void setBudgetExceededDepartments(List<String> budgetExceededDepartments) { this.budgetExceededDepartments = budgetExceededDepartments; }

    public Map<String, BigDecimal> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(Map<String, BigDecimal> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }
}
