import { apiRequest } from './api';

export const transactionService = {
  // Unified Transactions
  getAllTransactions: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.type) query.append('type', params.type);
    if (params.categoryId) query.append('categoryId', params.categoryId);
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);
    
    const endpoint = `/api/transactions${query.toString() ? `?${query.toString()}` : ''}`;
    const data = await apiRequest(endpoint, { method: 'GET' });
    return Array.isArray(data) ? data : (data?.content || []);
  },

  getTransactionById: async (id) => {
    return apiRequest(`/api/transactions/${id}`, { method: 'GET' });
  },

  createTransaction: async (data) => {
    return await apiRequest('/api/transactions', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  },

  updateTransaction: async (id, data) => {
    return await apiRequest(`/api/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  },

  deleteTransaction: async (id) => {
    await apiRequest(`/api/transactions/${id}`, { method: 'DELETE' });
    return true;
  },

  // Income Specific Shortcuts (Admin only)
  getIncome: async (params = {}) => {
    const query = new URLSearchParams();
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);
    const endpoint = `/api/income${query.toString() ? `?${query.toString()}` : ''}`;
    const data = await apiRequest(endpoint, { method: 'GET' });
    return Array.isArray(data) ? data : (data?.content || []);
  },

  createIncome: async (data) => {
    return await apiRequest('/api/income', {
      method: 'POST',
      body: JSON.stringify({ ...data, type: 'INCOME' })
    });
  },

  updateIncome: async (id, data) => {
    return await apiRequest(`/api/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...data, type: 'INCOME' })
    });
  },

  deleteIncome: async (id) => {
    await apiRequest(`/api/transactions/${id}`, { method: 'DELETE' });
    return true;
  },

  // Expense Specific Shortcuts
  getExpenses: async (params = {}) => {
    return transactionService.getAllTransactions({ ...params, type: 'EXPENSE' });
  },

  createExpense: async (data) => {
    return transactionService.createTransaction({ ...data, type: 'EXPENSE' });
  }
};

export default transactionService;
