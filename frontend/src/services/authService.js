import { apiRequest } from './api';
import { saveAuthData, clearAuthData, getStoredToken } from '../utils/tokenUtils';

export const authService = {
  // Legacy / Direct Registration (if needed)
  async register(username, email, password, fullName) {
    const data = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password, fullName })
    });
    if (data && data.token) {
      saveAuthData(data.token, data.user);
    }
    return data;
  },

  // 1. Manager Registration (No password, role automatically assigned as ROLE_MANAGER)
  async registerManager(managerData) {
    return await apiRequest('/api/auth/register/manager', {
      method: 'POST',
      body: JSON.stringify(managerData)
    });
  },

  // 2. Employee Registration (No password, role automatically assigned as ROLE_EMPLOYEE)
  async registerEmployee(employeeData) {
    return await apiRequest('/api/auth/register/employee', {
      method: 'POST',
      body: JSON.stringify(employeeData)
    });
  },

  // 3. Password Creation via Approved Token
  async createPassword(token, newPassword, confirmPassword) {
    return await apiRequest('/api/auth/create-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword, confirmPassword })
    });
  },

  // 3b. Validate Setup Token (fetches email and assigned role)
  async validateSetupToken(token) {
    return await apiRequest(`/api/auth/validate-setup-token?token=${encodeURIComponent(token)}`);
  },

  // 4. Admin: List Pending and Filtered Registrations
  async getPendingUsers(status = '') {
    const query = status ? `?status=${status}` : '';
    return await apiRequest(`/api/auth/admin/pending-users${query}`);
  },

  // 5. Admin: Approve Registration & Dispatch Setup Token
  async approveUser(userId) {
    return await apiRequest(`/api/auth/admin/users/${userId}/approve`, {
      method: 'PUT'
    });
  },

  // 6. Admin: Reject Registration
  async rejectUser(userId, reason) {
    return await apiRequest(`/api/auth/admin/users/${userId}/reject`, {
      method: 'PUT',
      body: JSON.stringify({ reason })
    });
  },

  // 7. Admin: Resend Password Setup Link
  async resendPasswordSetup(userId) {
    return await apiRequest(`/api/auth/admin/resend-password-setup?userId=${userId}`, {
      method: 'POST'
    });
  },

  // 7b. Admin: Update User Status (ACTIVE, SUSPENDED, REJECTED)
  async updateUserStatus(userId, status) {
    return await apiRequest(`/api/auth/admin/users/${userId}/status?status=${encodeURIComponent(status)}`, {
      method: 'PUT'
    });
  },

  // 7c. Admin: Update User Department
  async updateUserDepartment(userId, departmentId, departmentName) {
    const query = departmentName ? `&departmentName=${encodeURIComponent(departmentName)}` : '';
    return await apiRequest(`/api/auth/admin/users/${userId}/department?departmentId=${departmentId}${query}`, {
      method: 'PUT'
    });
  },

  // 7d. Admin: Update User Role
  async updateUserRole(userId, role) {
    return await apiRequest(`/api/auth/admin/users/${userId}/role?role=${encodeURIComponent(role)}`, {
      method: 'PUT'
    });
  },

  // 7e. Admin: Delete User
  async deleteUser(userId) {
    return await apiRequest(`/api/auth/admin/users/${userId}`, {
      method: 'DELETE'
    });
  },

  // 8. Common Login (Checks AccountStatus strictly in Auth Service)
  async login(usernameOrEmail, password) {
    localStorage.removeItem('fintrack_local_transactions');
    localStorage.removeItem('fintrack_local_expenses');
    localStorage.removeItem('fintrack_local_categories');
    localStorage.removeItem('fintrack_budget_confirmed_month');
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: usernameOrEmail, password })
    });
    if (data && data.token) {
      saveAuthData(data.token, data.user);
    }
    return data;
  },

  async getCurrentUser() {
    return await apiRequest('/api/auth/me');
  },

  async changePassword(currentPassword, newPassword) {
    return await apiRequest('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  },

  async updateProfile(profileData) {
    const updatedUser = await apiRequest('/api/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData)
    });
    if (updatedUser) {
      const token = getStoredToken();
      saveAuthData(token, updatedUser);
    }
    return updatedUser;
  },

  async forgotPassword(email) {
    return await apiRequest('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email })
    });
  },

  async validateResetToken(token) {
    return await apiRequest('/api/auth/validate-reset-token', {
      method: 'POST',
      body: JSON.stringify({ token })
    });
  },

  async resetPassword(token, newPassword) {
    return await apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword })
    });
  },

  logout() {
    clearAuthData();
  }
};
