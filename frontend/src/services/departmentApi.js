import { apiRequest } from './api';

export const departmentApi = {
  async getAllDepartments() {
    const data = await apiRequest('/api/departments');
    if (Array.isArray(data)) {
      return data;
    }
    return [];
  },

  async getDepartmentById(id) {
    return await apiRequest(`/api/departments/${id}`);
  },

  async getDepartmentEmployees(id) {
    return await apiRequest(`/api/departments/${id}/employees`);
  },

  async getDepartmentManager(id) {
    return await apiRequest(`/api/departments/${id}/manager`);
  },

  async createDepartment(deptData) {
    return await apiRequest('/api/departments', {
      method: 'POST',
      body: JSON.stringify(deptData)
    });
  },

  async updateDepartment(id, deptData) {
    return await apiRequest(`/api/departments/${id}`, {
      method: 'PUT',
      body: JSON.stringify(deptData)
    });
  },

  async deleteDepartment(id) {
    return await apiRequest(`/api/departments/${id}`, { method: 'DELETE' });
  }
};
