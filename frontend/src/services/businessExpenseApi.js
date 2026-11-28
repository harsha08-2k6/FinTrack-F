import { apiRequest } from './api';

export const businessExpenseApi = {
  async getExpenses(filters = {}) {
    const query = new URLSearchParams();
    if (filters.departmentId && filters.departmentId !== 'ALL') query.set('departmentId', filters.departmentId);
    if (filters.status && filters.status !== 'ALL') query.set('status', filters.status);
    if (filters.type) query.set('type', filters.type);
    if (filters.startDate) query.set('startDate', filters.startDate);
    if (filters.endDate) query.set('endDate', filters.endDate);

    const queryString = query.toString();
    try {
      const data = await apiRequest(`/api/transactions/department${queryString ? `?${queryString}` : ''}`);
      if (Array.isArray(data)) {
        return data;
      }
      return [];
    } catch (err) {
      // Fallback for individual employee personal transactions
      try {
        const directData = await apiRequest(`/api/transactions${queryString ? `?${queryString}` : ''}`);
        if (Array.isArray(directData)) {
          return directData;
        }
      } catch (e) {
        console.error('Failed to retrieve transactions from backend:', e.message);
      }
      return [];
    }
  },

  async createExpense(expenseData) {
    return await apiRequest('/api/transactions', {
      method: 'POST',
      body: JSON.stringify({
        ...expenseData,
        type: 'EXPENSE',
        paymentMethod: expenseData.paymentMethod || 'Corporate Card'
      })
    });
  },

  async approveExpense(transactionId) {
    return await apiRequest(`/api/transactions/${transactionId}/approve`, {
      method: 'PATCH'
    });
  },

  async rejectExpense(transactionId, reason = 'Rejected by department manager') {
    return await apiRequest(`/api/transactions/${transactionId}/reject`, {
      method: 'PATCH',
      body: JSON.stringify({ reason })
    });
  }
};
