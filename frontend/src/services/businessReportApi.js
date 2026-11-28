import { apiRequest } from './api';

export const businessReportApi = {
  async getCompanySummary(month = '') {
    try {
      const data = await apiRequest(`/api/reports/company-summary${month ? `?month=${month}` : ''}`);
      if (data && typeof data === 'object') {
        return {
          month: data.month || month,
          totalCompanyExpenses: data.totalCompanyExpenses || 0,
          totalCompanyBudget: data.totalCompanyBudget || 0,
          totalRemainingBudget: data.totalRemainingBudget || 0,
          companyBudgetUtilizationPercentage: data.companyBudgetUtilizationPercentage || 0,
          totalTransactions: data.totalTransactions || 0,
          totalPendingApprovals: data.totalPendingApprovals || 0,
          totalApprovedExpensesCount: data.totalApprovedExpensesCount || 0,
          totalRejectedExpensesCount: data.totalRejectedExpensesCount || 0,
          predictedNextYearBudget: data.predictedNextYearBudget || 0,
          departmentSummaries: Array.isArray(data.departmentSummaries) ? data.departmentSummaries : [],
          topSpendingDepartments: Array.isArray(data.topSpendingDepartments) ? data.topSpendingDepartments : [],
          budgetExceededDepartments: Array.isArray(data.budgetExceededDepartments) ? data.budgetExceededDepartments : [],
          categoryBreakdown: data.categoryBreakdown || {}
        };
      }
      return null;
    } catch (err) {
      console.error('Failed to retrieve company summary from backend:', err.message);
      return null;
    }
  },

  async getDepartmentSummary(departmentId, month = '') {
    try {
      return await apiRequest(`/api/reports/department-summary?departmentId=${departmentId}${month ? `&month=${month}` : ''}`);
    } catch (err) {
      console.error('Failed to retrieve department summary from backend:', err.message);
      return null;
    }
  }
};
