import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Check, 
  X, 
  RefreshCw, 
  AlertCircle, 
  Search, 
  Filter, 
  Mail, 
  UserCheck, 
  Calendar, 
  Building2, 
  Shield, 
  Trash2, 
  Lock, 
  Unlock, 
  Edit3, 
  UserX, 
  MoreVertical,
  CheckCircle2
} from 'lucide-react';
import { authService } from '../services/authService';
import { departmentApi } from '../services/departmentApi';

export const AdminUserManagement = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('ALL'); // ALL, PENDING, ACTIVE, SUSPENDED
  
  // Rejection modal
  const [rejectingUser, setRejectingUser] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // Department edit modal
  const [editingDeptUser, setEditingDeptUser] = useState(null);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedDeptName, setSelectedDeptName] = useState('');

  // Role edit modal
  const [editingRoleUser, setEditingRoleUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('ROLE_EMPLOYEE');
  const [directSetupLink, setDirectSetupLink] = useState('');

  // Admin Quick Create User Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    role: 'ROLE_MANAGER',
    fullName: '',
    email: '',
    phoneNumber: '',
    departmentId: '',
    designation: ''
  });
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState('');

  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsersAndDepts = async () => {
    setLoading(true);
    setError('');
    try {
      const [usersData, deptsData] = await Promise.all([
        authService.getPendingUsers(statusFilter),
        departmentApi.getAllDepartments().catch(() => [])
      ]);
      if (Array.isArray(usersData)) {
        setUsers(usersData);
      }
      if (Array.isArray(deptsData)) {
        setDepartments(deptsData);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch corporate users directory.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersAndDepts();
  }, [statusFilter]);

  const handleApprove = async (userId, userFullName) => {
    if (!window.confirm(`Approve registration for ${userFullName}? A secure single-use password creation link will be dispatched via email.`)) {
      return;
    }

    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    setDirectSetupLink('');
    try {
      const res = await authService.approveUser(userId);
      if (res && res.setupUrl) {
        setDirectSetupLink(res.setupUrl);
        setSuccessMsg(`Registration approved for ${userFullName}! Activation email dispatched to their inbox.`);
      } else {
        setSuccessMsg(`Registration approved for ${userFullName}! Account activation email dispatched.`);
      }
      await fetchUsersAndDepts();
    } catch (err) {
      setError(err.message || `Failed to approve user #${userId}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenRejectModal = (user) => {
    setRejectingUser(user);
    setRejectionReason('Registration details could not be validated against corporate directory.');
  };

  const handleConfirmReject = async () => {
    if (!rejectingUser) return;
    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await authService.rejectUser(rejectingUser.id, rejectionReason);
      setSuccessMsg(`Registration rejected for ${rejectingUser.fullName}. Status notification dispatched.`);
      setRejectingUser(null);
      await fetchUsersAndDepts();
    } catch (err) {
      setError(err.message || `Failed to reject user #${rejectingUser.id}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleResendSetup = async (userId, userEmail) => {
    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await authService.resendPasswordSetup(userId);
      setSuccessMsg(`Password setup link successfully resent to ${userEmail}.`);
    } catch (err) {
      setError(err.message || `Failed to resend password setup link to user #${userId}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (user) => {
    const nextStatus = user.accountStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const confirmMsg = nextStatus === 'SUSPENDED' 
      ? `Suspend account access for ${user.fullName}? User will not be able to log in.`
      : `Re-activate account access for ${user.fullName}?`;
    
    if (!window.confirm(confirmMsg)) return;

    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await authService.updateUserStatus(user.id, nextStatus);
      setSuccessMsg(`Account status updated to ${nextStatus} for ${user.fullName}.`);
      await fetchUsersAndDepts();
    } catch (err) {
      setError(err.message || `Failed to update status for user #${user.id}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveDepartment = async () => {
    if (!editingDeptUser || !selectedDeptId) return;
    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await authService.updateUserDepartment(editingDeptUser.id, selectedDeptId, selectedDeptName);
      setSuccessMsg(`Department updated to "${selectedDeptName}" for ${editingDeptUser.fullName}.`);
      setEditingDeptUser(null);
      await fetchUsersAndDepts();
    } catch (err) {
      setError(err.message || `Failed to update department for user #${editingDeptUser.id}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveRole = async () => {
    if (!editingRoleUser || !selectedRole) return;
    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await authService.updateUserRole(editingRoleUser.id, selectedRole);
      setSuccessMsg(`Role updated to ${selectedRole} for ${editingRoleUser.fullName}.`);
      setEditingRoleUser(null);
      await fetchUsersAndDepts();
    } catch (err) {
      setError(err.message || `Failed to update role for user #${editingRoleUser.id}`);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateUserSubmit = async (e) => {
    e.preventDefault();
    setCreateError('');
    if (!createFormData.fullName.trim() || !createFormData.email.trim() || !createFormData.departmentId || !createFormData.designation.trim()) {
      setCreateError('All fields including department selection are required.');
      return;
    }
    setCreateSubmitting(true);
    try {
      if (createFormData.role === 'ROLE_MANAGER') {
        const res = await authService.registerManager({
          fullName: createFormData.fullName.trim(),
          email: createFormData.email.trim().toLowerCase(),
          phoneNumber: createFormData.phoneNumber.trim(),
          departmentId: Number(createFormData.departmentId),
          designation: createFormData.designation.trim()
        });
        setSuccessMsg(`Manager registration created for ${createFormData.fullName}! Assigned ID: ${res.managerId || res.employeeId}.`);
      } else {
        const res = await authService.registerEmployee({
          fullName: createFormData.fullName.trim(),
          email: createFormData.email.trim().toLowerCase(),
          phoneNumber: createFormData.phoneNumber.trim(),
          departmentId: Number(createFormData.departmentId),
          designation: createFormData.designation.trim()
        });
        setSuccessMsg(`Employee registration created for ${createFormData.fullName}! Assigned ID: ${res.employeeId}.`);
      }
      setIsCreateModalOpen(false);
      setCreateFormData({
        role: 'ROLE_MANAGER',
        fullName: '',
        email: '',
        phoneNumber: '',
        departmentId: '',
        designation: ''
      });
      await fetchUsersAndDepts();
    } catch (err) {
      setCreateError(err.message || 'Failed to create user account.');
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Permanently delete user record for ${user.fullName} (${user.email})? This action cannot be undone.`)) {
      return;
    }

    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await authService.deleteUser(user.id);
      setSuccessMsg(`User record for ${user.fullName} was permanently deleted.`);
      await fetchUsersAndDepts();
    } catch (err) {
      setError(err.message || `Failed to delete user #${user.id}`);
    } finally {
      setActionLoading(false);
    }
  };

  // Filtered users
  const filteredUsers = users.filter(u => {
    // Tab filter
    if (activeTab === 'PENDING' && u.accountStatus !== 'PENDING_APPROVAL') return false;
    if (activeTab === 'ACTIVE' && u.accountStatus !== 'ACTIVE') return false;
    if (activeTab === 'SUSPENDED' && u.accountStatus !== 'SUSPENDED') return false;

    // Role filter
    if (roleFilter && u.role !== roleFilter) return false;

    // Search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const nameMatch = (u.fullName || '').toLowerCase().includes(term);
      const emailMatch = (u.email || '').toLowerCase().includes(term);
      const deptMatch = (u.departmentName || '').toLowerCase().includes(term);
      const roleMatch = (u.role || '').toLowerCase().includes(term);
      const empIdMatch = (u.employeeId || '').toLowerCase().includes(term);
      return nameMatch || emailMatch || deptMatch || roleMatch || empIdMatch;
    }
    return true;
  });

  const pendingCount = users.filter(u => u.accountStatus === 'PENDING_APPROVAL').length;

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING_APPROVAL':
        return { label: 'PENDING APPROVAL', bg: '#FEF3C7', color: '#D97706', border: '#FDE68A' };
      case 'APPROVED_AWAITING_PASSWORD':
      case 'APPROVED':
        return { label: 'AWAITING PASSWORD', bg: '#E0F2FE', color: '#0369A1', border: '#BAE6FD' };
      case 'ACTIVE':
        return { label: 'ACTIVE', bg: '#DCFCE7', color: '#16A34A', border: '#BBF7D0' };
      case 'SUSPENDED':
        return { label: 'SUSPENDED', bg: '#FEE2E2', color: '#DC2626', border: '#FECACA' };
      case 'REJECTED':
        return { label: 'REJECTED', bg: '#F1F5F9', color: '#64748B', border: '#E2E8F0' };
      default:
        return { label: status || 'UNKNOWN', bg: '#F1F5F9', color: '#475569', border: '#E2E8F0' };
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1440px', margin: '0 auto', color: '#0F172A' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <span style={{ background: '#0F172A', color: '#38BDF8', padding: '3px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '800' }}>
              ADMINISTRATION
            </span>
            <span style={{ background: '#E0F2FE', color: '#0284C7', padding: '3px 10px', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '800' }}>
              CORPORATE RBAC
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>
            User Management & Access Approvals
          </h1>
          <p style={{ color: '#64748B', fontSize: '0.9rem', marginTop: '0.25rem' }}>
            Review pending registrations, activate/suspend employee accounts, reassign departments, and configure roles.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.65rem 1.15rem',
              background: '#0F172A',
              border: 'none',
              borderRadius: '8px',
              color: '#FFFFFF',
              fontWeight: '700',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            <UserCheck size={16} color="#38BDF8" />
            <span>+ Register New User</span>
          </button>
          <button
            onClick={fetchUsersAndDepts}
            disabled={loading || actionLoading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              padding: '0.65rem 1.15rem',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              color: '#334155',
              fontWeight: '600',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            <span>Refresh Users</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '0.5rem',
          padding: '0.85rem 1.25rem',
          background: '#ECFDF5',
          border: '1px solid #A7F3D0',
          borderRadius: '10px',
          color: '#065F46',
          fontSize: '0.9rem',
          marginBottom: '1.5rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <CheckCircle2 size={18} />
            <span style={{ fontWeight: '600' }}>{successMsg}</span>
          </div>
          {directSetupLink && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              marginTop: '0.25rem',
              padding: '0.5rem 0.75rem',
              background: '#FFFFFF',
              borderRadius: '6px',
              border: '1px solid #A7F3D0'
            }}>
              <span style={{ fontSize: '0.8rem', color: '#047857', wordBreak: 'break-all', flex: 1 }}>
                <strong>Direct Password Link:</strong> {directSetupLink}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(directSetupLink);
                  alert('Password setup link copied to clipboard!');
                }}
                style={{
                  padding: '0.3rem 0.75rem',
                  background: '#10B981',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: '4px',
                  fontSize: '0.75rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                Copy Link
              </button>
            </div>
          )}
        </div>
      )}

      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.85rem 1.25rem',
          background: '#FEF2F2',
          border: '1px solid #FECACA',
          borderRadius: '10px',
          color: '#DC2626',
          fontSize: '0.9rem',
          marginBottom: '1.5rem'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '1px solid #E2E8F0', paddingBottom: '0.5rem' }}>
        {[
          { id: 'ALL', label: `All Users (${users.length})` },
          { id: 'PENDING', label: `Pending Approvals (${pendingCount})` },
          { id: 'ACTIVE', label: 'Active Users' },
          { id: 'SUSPENDED', label: 'Suspended Accounts' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: '8px',
              border: 'none',
              background: activeTab === tab.id ? '#0F172A' : '#F1F5F9',
              color: activeTab === tab.id ? '#FFFFFF' : '#475569',
              fontWeight: '700',
              fontSize: '0.825rem',
              cursor: 'pointer'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '1.5rem',
        flexWrap: 'wrap',
        background: '#FFFFFF',
        padding: '1rem',
        borderRadius: '12px',
        border: '1px solid #E2E8F0'
      }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '240px' }}>
          <input
            type="text"
            placeholder="Search by name, email, department, role, or employee ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem 0.65rem 2.4rem',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              fontSize: '0.875rem',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
          <Search size={16} color="#94A3B8" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={16} color="#64748B" />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            style={{
              padding: '0.65rem 0.85rem',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              fontSize: '0.875rem',
              outline: 'none',
              background: '#FFFFFF',
              fontWeight: '600',
              color: '#334155'
            }}
          >
            <option value="">All Roles</option>
            <option value="ROLE_ADMIN">Admins</option>
            <option value="ROLE_MANAGER">Managers</option>
            <option value="ROLE_EMPLOYEE">Employees</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div style={{
        background: '#FFFFFF',
        borderRadius: '12px',
        border: '1px solid #E2E8F0',
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
      }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.85rem 1rem' }}>User / Identity</th>
                <th style={{ padding: '0.85rem 1rem' }}>Role</th>
                <th style={{ padding: '0.85rem 1rem' }}>Department & Designation</th>
                <th style={{ padding: '0.85rem 1rem' }}>Status</th>
                <th style={{ padding: '0.85rem 1rem' }}>Registration Date</th>
                <th style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>Actions & Controls</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: '3rem', textAlign: 'center', color: '#94A3B8' }}>
                    {loading ? 'Loading user directory...' : 'No user records found matching the filter.'}
                  </td>
                </tr>
              ) : (
                filteredUsers.map(user => {
                  const badge = getStatusBadge(user.accountStatus);
                  const isPending = user.accountStatus === 'PENDING_APPROVAL';
                  const isAwaitingPassword = user.accountStatus === 'APPROVED_AWAITING_PASSWORD' || user.accountStatus === 'APPROVED';
                  const isActive = user.accountStatus === 'ACTIVE';
                  const isSuspended = user.accountStatus === 'SUSPENDED';

                  return (
                    <tr key={user.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      {/* Name / Email / ID */}
                      <td style={{ padding: '1rem' }}>
                        <div style={{ fontWeight: '700', color: '#0F172A', fontSize: '0.9rem' }}>
                          {user.fullName || user.username}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: '#64748B', fontSize: '0.8rem', marginTop: '0.15rem' }}>
                          <Mail size={12} />
                          <span>{user.email}</span>
                        </div>
                        {user.employeeId && (
                          <div style={{ fontSize: '0.75rem', color: '#94A3B8', marginTop: '0.15rem' }}>
                            ID: <strong style={{ color: '#475569' }}>{user.employeeId}</strong>
                          </div>
                        )}
                      </td>

                      {/* Role */}
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <span style={{
                            padding: '0.25rem 0.6rem',
                            borderRadius: '6px',
                            fontSize: '0.75rem',
                            fontWeight: '700',
                            background: user.role === 'ROLE_ADMIN' ? '#EDE9FE' : user.role === 'ROLE_MANAGER' ? '#E0F2FE' : '#F1F5F9',
                            color: user.role === 'ROLE_ADMIN' ? '#6D28D9' : user.role === 'ROLE_MANAGER' ? '#0369A1' : '#334155'
                          }}>
                            {user.role}
                          </span>
                          {user.role !== 'ROLE_ADMIN' && (
                            <button
                              title="Change Role"
                              onClick={() => {
                                setEditingRoleUser(user);
                                setSelectedRole(user.role);
                              }}
                              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#94A3B8' }}
                            >
                              <Edit3 size={13} />
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Department */}
                      <td style={{ padding: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                          <div style={{ fontWeight: '600', color: '#334155' }}>
                            {user.departmentName || '—'}
                          </div>
                          <button
                            title="Reassign Department"
                            onClick={() => {
                              setEditingDeptUser(user);
                              setSelectedDeptId(user.departmentId || '');
                              setSelectedDeptName(user.departmentName || '');
                            }}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px', color: '#94A3B8' }}
                          >
                            <Edit3 size={13} />
                          </button>
                        </div>
                        {user.designation && (
                          <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                            {user.designation}
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td style={{ padding: '1rem' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '0.25rem 0.6rem',
                          borderRadius: '6px',
                          fontSize: '0.72rem',
                          fontWeight: '800',
                          letterSpacing: '0.03em',
                          background: badge.bg,
                          color: badge.color,
                          border: `1px solid ${badge.border}`
                        }}>
                          {badge.label}
                        </span>
                      </td>

                      {/* Registration Date */}
                      <td style={{ padding: '1rem', color: '#64748B', fontSize: '0.8rem' }}>
                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '1rem', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                          {isPending && (
                            <>
                              <button
                                onClick={() => handleApprove(user.id, user.fullName)}
                                disabled={actionLoading}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.3rem',
                                  padding: '0.4rem 0.75rem',
                                  background: '#10B981',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontWeight: '700',
                                  fontSize: '0.78rem',
                                  cursor: 'pointer'
                                }}
                              >
                                <Check size={13} /> Approve
                              </button>
                              <button
                                onClick={() => handleOpenRejectModal(user)}
                                disabled={actionLoading}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.3rem',
                                  padding: '0.4rem 0.75rem',
                                  background: '#EF4444',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  borderRadius: '6px',
                                  fontWeight: '700',
                                  fontSize: '0.78rem',
                                  cursor: 'pointer'
                                }}
                              >
                                <X size={13} /> Reject
                              </button>
                            </>
                          )}

                          {isAwaitingPassword && (
                            <button
                              onClick={() => handleResendSetup(user.id, user.email)}
                              disabled={actionLoading}
                              title="Resend single-use password creation link"
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                padding: '0.4rem 0.75rem',
                                background: '#E0F2FE',
                                color: '#0369A1',
                                border: '1px solid #BAE6FD',
                                borderRadius: '6px',
                                fontWeight: '700',
                                fontSize: '0.78rem',
                                cursor: 'pointer'
                              }}
                            >
                              <Mail size={13} /> Resend Link
                            </button>
                          )}

                          {(isActive || isSuspended) && (
                            <button
                              onClick={() => handleToggleStatus(user)}
                              disabled={actionLoading}
                              title={isActive ? 'Suspend User Access' : 'Activate User Access'}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                padding: '0.4rem 0.75rem',
                                background: isActive ? '#FEF2F2' : '#ECFDF5',
                                color: isActive ? '#DC2626' : '#059669',
                                border: `1px solid ${isActive ? '#FECACA' : '#A7F3D0'}`,
                                borderRadius: '6px',
                                fontWeight: '700',
                                fontSize: '0.78rem',
                                cursor: 'pointer'
                              }}
                            >
                              {isActive ? <Lock size={13} /> : <Unlock size={13} />}
                              <span>{isActive ? 'Suspend' : 'Activate'}</span>
                            </button>
                          )}

                          {user.role !== 'ROLE_ADMIN' && (
                            <button
                              onClick={() => handleDeleteUser(user)}
                              disabled={actionLoading}
                              title="Delete user record"
                              style={{
                                padding: '0.4rem 0.55rem',
                                background: '#F8FAFC',
                                color: '#64748B',
                                border: '1px solid #CBD5E1',
                                borderRadius: '6px',
                                cursor: 'pointer'
                              }}
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectingUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            maxWidth: '480px',
            width: '100%',
            padding: '1.5rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0F172A', margin: '0 0 0.5rem 0' }}>
              Reject Registration: {rejectingUser.fullName}
            </h3>
            <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Specify the reason for registration rejection. This will be recorded and communicated to the user.
            </p>
            <textarea
              rows={4}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '0.85rem',
                outline: 'none',
                boxSizing: 'border-box',
                marginBottom: '1.25rem'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button
                onClick={() => setRejectingUser(null)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  background: '#F1F5F9',
                  border: '1px solid #CBD5E1',
                  fontWeight: '600',
                  fontSize: '0.825rem',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReject}
                disabled={actionLoading}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  background: '#EF4444',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: '700',
                  fontSize: '0.825rem',
                  cursor: 'pointer'
                }}
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reassign Department Modal */}
      {editingDeptUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            maxWidth: '440px',
            width: '100%',
            padding: '1.5rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0F172A', margin: '0 0 0.5rem 0' }}>
              Reassign Department
            </h3>
            <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Select a new corporate department for <strong>{editingDeptUser.fullName}</strong>.
            </p>
            <select
              value={selectedDeptId}
              onChange={(e) => {
                const id = e.target.value;
                setSelectedDeptId(id);
                const dept = departments.find(d => String(d.id) === String(id));
                if (dept) setSelectedDeptName(dept.departmentName);
              }}
              style={{
                width: '100%',
                padding: '0.65rem',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '0.875rem',
                outline: 'none',
                background: '#FFFFFF',
                boxSizing: 'border-box',
                marginBottom: '1.25rem'
              }}
            >
              <option value="">Select Department...</option>
              {departments.map(d => (
                <option key={d.id} value={d.id}>{d.departmentName}</option>
              ))}
            </select>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button
                onClick={() => setEditingDeptUser(null)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  background: '#F1F5F9',
                  border: '1px solid #CBD5E1',
                  fontWeight: '600',
                  fontSize: '0.825rem',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveDepartment}
                disabled={actionLoading || !selectedDeptId}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  background: '#0F172A',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: '700',
                  fontSize: '0.825rem',
                  cursor: 'pointer'
                }}
              >
                Save Department
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Role Change Modal */}
      {editingRoleUser && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            maxWidth: '440px',
            width: '100%',
            padding: '1.5rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0F172A', margin: '0 0 0.5rem 0' }}>
              Modify Role Permissions
            </h3>
            <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Change role permissions for <strong>{editingRoleUser.fullName}</strong>.
            </p>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              style={{
                width: '100%',
                padding: '0.65rem',
                borderRadius: '8px',
                border: '1px solid #CBD5E1',
                fontSize: '0.875rem',
                outline: 'none',
                background: '#FFFFFF',
                boxSizing: 'border-box',
                marginBottom: '1.25rem'
              }}
            >
              <option value="ROLE_EMPLOYEE">ROLE_EMPLOYEE (Staff Member)</option>
              <option value="ROLE_MANAGER">ROLE_MANAGER (Department Manager)</option>
              <option value="ROLE_ADMIN">ROLE_ADMIN (Corporate Administrator)</option>
            </select>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button
                onClick={() => setEditingRoleUser(null)}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  background: '#F1F5F9',
                  border: '1px solid #CBD5E1',
                  fontWeight: '600',
                  fontSize: '0.825rem',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveRole}
                disabled={actionLoading}
                style={{
                  padding: '0.5rem 1rem',
                  borderRadius: '6px',
                  background: '#0F172A',
                  color: '#FFFFFF',
                  border: 'none',
                  fontWeight: '700',
                  fontSize: '0.825rem',
                  cursor: 'pointer'
                }}
              >
                Save Role
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Admin Quick Register User Modal */}
      {isCreateModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.6)',
          backdropFilter: 'blur(3px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 100,
          padding: '1rem'
        }}>
          <div style={{
            background: '#FFFFFF',
            borderRadius: '12px',
            maxWidth: '500px',
            width: '100%',
            padding: '1.75rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
            border: '1px solid #E2E8F0'
          }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#0F172A', margin: '0 0 0.5rem 0' }}>
              Register New Corporate User
            </h3>
            <p style={{ fontSize: '0.825rem', color: '#64748B', margin: '0 0 1.25rem 0' }}>
              Create an official Manager or Staff profile. The backend will automatically generate their unique Corporate ID.
            </p>

            {createError && (
              <div style={{ padding: '0.65rem 0.85rem', background: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '6px', color: '#DC2626', fontSize: '0.8rem', marginBottom: '1rem' }}>
                {createError}
              </div>
            )}

            <form onSubmit={handleCreateUserSubmit}>
              {/* Role Selection */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: '#64748B', marginBottom: '0.35rem' }}>
                  Account Role *
                </label>
                <select
                  value={createFormData.role}
                  onChange={(e) => setCreateFormData({ ...createFormData, role: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.875rem',
                    fontWeight: '700',
                    color: '#0F172A',
                    background: '#F8FAFC'
                  }}
                >
                  <option value="ROLE_MANAGER">ROLE_MANAGER (Department Manager - MGR-YYYY-XXXX)</option>
                  <option value="ROLE_EMPLOYEE">ROLE_EMPLOYEE (Standard Staff - EMP-YYYY-XXXX)</option>
                </select>
              </div>

              {/* Full Name */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: '#64748B', marginBottom: '0.35rem' }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Siva Harsha Vardhan Reddy"
                  value={createFormData.fullName}
                  onChange={(e) => setCreateFormData({ ...createFormData, fullName: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              {/* Email */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: '#64748B', marginBottom: '0.35rem' }}>
                  Corporate Email *
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. manager@fintrack.corp"
                  value={createFormData.email}
                  onChange={(e) => setCreateFormData({ ...createFormData, email: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.875rem'
                  }}
                />
              </div>

              {/* Phone & Designation Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: '#64748B', marginBottom: '0.35rem' }}>
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="+91 9658466999"
                    value={createFormData.phoneNumber}
                    onChange={(e) => setCreateFormData({ ...createFormData, phoneNumber: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.65rem',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: '#64748B', marginBottom: '0.35rem' }}>
                    Designation *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Manager"
                    value={createFormData.designation}
                    onChange={(e) => setCreateFormData({ ...createFormData, designation: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.65rem',
                      borderRadius: '8px',
                      border: '1px solid #CBD5E1',
                      fontSize: '0.875rem'
                    }}
                  />
                </div>
              </div>

              {/* Department Dropdown */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: '700', textTransform: 'uppercase', color: '#64748B', marginBottom: '0.35rem' }}>
                  Assigned Department *
                </label>
                <select
                  required
                  value={createFormData.departmentId}
                  onChange={(e) => setCreateFormData({ ...createFormData, departmentId: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    borderRadius: '8px',
                    border: '1px solid #CBD5E1',
                    fontSize: '0.875rem',
                    background: '#FFFFFF'
                  }}
                >
                  <option value="">Select Department...</option>
                  {(departments.length > 0 ? departments : [
                    { departmentId: 1, departmentName: 'Information Technology (IT)' },
                    { departmentId: 2, departmentName: 'Human Resources (HR)' },
                    { departmentId: 3, departmentName: 'Marketing' },
                    { departmentId: 4, departmentName: 'Finance & Accounting' },
                    { departmentId: 5, departmentName: 'Operations' }
                  ]).map(d => (
                    <option key={d.departmentId} value={d.departmentId}>{d.departmentName}</option>
                  ))}
                </select>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  style={{
                    padding: '0.55rem 1rem',
                    borderRadius: '6px',
                    background: '#F1F5F9',
                    color: '#475569',
                    border: '1px solid #CBD5E1',
                    fontWeight: '600',
                    fontSize: '0.825rem',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createSubmitting}
                  style={{
                    padding: '0.55rem 1.25rem',
                    borderRadius: '6px',
                    background: '#0F172A',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: '700',
                    fontSize: '0.825rem',
                    cursor: 'pointer'
                  }}
                >
                  {createSubmitting ? 'Registering...' : `Register ${createFormData.role === 'ROLE_MANAGER' ? 'Manager' : 'Employee'}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUserManagement;
