import { apiRequest } from './api';

export const budgetApi = {
  async getDepartmentBudgets(month = '') {
    try {
      const data = await apiRequest(`/api/budgets/department${month ? `?month=${month}` : ''}`);
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    } catch (err) {
      console.error('Failed to fetch budgets from backend:', err.message);
      return [];
    }
  },

  async setDepartmentBudget(budgetData) {
    return await apiRequest('/api/budgets/department', {
      method: 'POST',
      body: JSON.stringify(budgetData)
    });
  }
};
