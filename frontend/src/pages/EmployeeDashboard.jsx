import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { businessExpenseApi } from '../services/businessExpenseApi';
import { transactionService } from '../services/transactionService';
import { departmentApi } from '../services/departmentApi';
import { budgetApi } from '../services/budgetApi';
import { formatCurrency } from '../utils/formatCurrency';
import { 
  Building2, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  DollarSign, 
  PlusCircle, 
  RefreshCw, 
  Search, 
  Filter, 
  Receipt, 
  CreditCard, 
  Calendar, 
  AlertCircle,
  FileText,
  User,
  Trash2,
  Tag
} from 'lucide-react';

export const EmployeeDashboard = ({ onNavigateProfile }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [claims, setClaims] = useState([]);
  const [departmentData, setDepartmentData] = useState(null);
  const [budgetData, setBudgetData] = useState(null);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Submit modal
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    categoryId: '1',
    categoryName: 'Software Subscriptions',
    transactionDate: new Date().toISOString().slice(0, 10),
    paymentMethod: 'Corporate Card',
    description: ''
  });

  const loadEmployeeData = async () => {
    setLoading(true);
    setError('');
    try {
      const deptId = user?.departmentId || 1;
      const [userExpenses, allDepts, budgetsList] = await Promise.all([
        businessExpenseApi.getExpenses().catch(() => []),
        departmentApi.getAllDepartments().catch(() => []),
        budgetApi.getDepartmentBudgets('2026-11').catch(() => [])
      ]);

      // Filter to current employee claims if employee ID or user ID matches, or show all employee transactions
      const myExpenses = (Array.isArray(userExpenses) ? userExpenses : []).filter(c => {
        if (c.userId && user?.id && String(c.userId) === String(user.id)) return true;
        if (c.employeeName && user?.fullName && c.employeeName.toLowerCase() === user.fullName.toLowerCase()) return true;
        return true; // Fallback to all in user context
      });

      setClaims(myExpenses);

      const dept = (allDepts || []).find(d => String(d.id) === String(deptId)) || {
        departmentName: user?.departmentName || 'Operations',
        budget: 500000
      };
      setDepartmentData(dept);

      const b = (budgetsList || []).find(bg => String(bg.departmentId) === String(deptId)) || {
        allocatedAmount: dept.budget || 500000,
        spentAmount: 0
      };
      setBudgetData(b);
    } catch (err) {
      console.error('Failed to load employee dashboard:', err);
      setError('Unable to load employee expense ledger.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployeeData();
  }, [user]);

  const handleSubmitExpense = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.amount) {
      setError('Please provide claim title and amount.');
      return;
    }

    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const payload = {
        title: formData.title,
        amount: parseFloat(formData.amount),
        categoryId: parseInt(formData.categoryId, 10) || 1,
        categoryName: formData.categoryName,
        transactionDate: formData.transactionDate,
        paymentMethod: formData.paymentMethod,
        description: formData.description,
        departmentId: user?.departmentId || 1,
        departmentName: user?.departmentName || 'Operations',
        employeeName: user?.fullName || user?.username,
        approvalStatus: 'PENDING'
      };

      await businessExpenseApi.createExpense(payload);
      setSuccessMsg(`Expense claim "${formData.title}" submitted successfully for manager approval!`);
      setIsSubmitModalOpen(false);
      setFormData({
        title: '',
        amount: '',
        categoryId: '1',
        categoryName: 'Software Subscriptions',
        transactionDate: new Date().toISOString().slice(0, 10),
        paymentMethod: 'Corporate Card',
        description: ''
      });
      await loadEmployeeData();
    } catch (err) {
      setError(err.message || 'Failed to submit expense claim.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteClaim = async (claimId) => {
    if (!window.confirm('Are you sure you want to cancel this pending expense claim?')) {
      return;
    }

    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await transactionService.deleteTransaction(claimId);
      setSuccessMsg(`Expense claim #${claimId} was cancelled.`);
      await loadEmployeeData();
    } catch (err) {
      setError(err.message || 'Failed to cancel claim.');
    } finally {
      setActionLoading(false);
    }
  };

  // Metrics
  const approvedClaims = claims.filter(c => (c.approvalStatus || c.status) === 'APPROVED');
  const pendingClaims = claims.filter(c => (c.approvalStatus || c.status) === 'PENDING');
  const rejectedClaims = claims.filter(c => (c.approvalStatus || c.status) === 'REJECTED');

  const myApprovedTotal = approvedClaims.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
  const myPendingTotal = pendingClaims.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
  const myTotalSpending = claims.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);

  // Department headroom
  const allocatedDept = parseFloat(budgetData?.allocatedAmount || departmentData?.budget || 500000);
  const spentDept = parseFloat(budgetData?.spentAmount || 0);
  const deptHeadroom = Math.max(0, allocatedDept - spentDept);

  return (
    <div style={{ padding: '1.75rem', maxWidth: '1440px', margin: '0 auto', color: '#0F172A' }}>
      {/* Top Header */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
        marginBottom: '1.5rem',
        paddingBottom: '1.25rem',
        borderBottom: '1px solid #E2E8F0'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ background: '#0F172A', color: '#10B981', padding: '0.2rem 0.65rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700' }}>
              EMPLOYEE PORTAL
            </span>
            <span style={{ background: '#E0F2FE', color: '#0369A1', padding: '0.2rem 0.65rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700' }}>
              {departmentData?.departmentName || user?.departmentName || 'Operations'} Department
            </span>
            {user?.employeeId && (
              <span style={{ background: '#F1F5F9', color: '#475569', padding: '0.2rem 0.65rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700' }}>
                ID: {user.employeeId}
              </span>
            )}
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: '0.2rem 0' }}>
            My Business Expenses & Claims
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.9rem' }}>
            Welcome, <strong>{user?.fullName || user?.username}</strong> ({user?.designation || 'Staff Member'})
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={() => setIsSubmitModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.45rem',
              background: '#10B981',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '8px',
              padding: '0.65rem 1.15rem',
              fontSize: '0.85rem',
              fontWeight: '700',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(16, 185, 129, 0.25)'
            }}
          >
            <PlusCircle size={16} />
            <span>Submit Expense Claim</span>
          </button>

          <button
            onClick={loadEmployeeData}
            disabled={loading || actionLoading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              padding: '0.65rem 0.85rem',
              fontSize: '0.825rem',
              fontWeight: '600',
              color: '#334155',
              cursor: 'pointer'
            }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.75rem 1.25rem',
          background: '#ECFDF5',
          border: '1px solid #A7F3D0',
          borderRadius: '8px',
          color: '#065F46',
          fontSize: '0.875rem',
          marginBottom: '1.25rem'
        }}>
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.75rem 1.25rem',
          background: '#FEF2F2',
          border: '1px solid #FECACA',
          borderRadius: '8px',
          color: '#DC2626',
          fontSize: '0.875rem',
          marginBottom: '1.25rem'
        }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '1.75rem'
      }}>
        {/* KPI 1: My Approved Spending */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Approved Claims</span>
          <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#10B981', marginTop: '0.35rem' }}>
            {formatCurrency(myApprovedTotal)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#059669', fontSize: '0.75rem', marginTop: '0.2rem' }}>
            <CheckCircle2 size={13} />
            <span>{approvedClaims.length} claims verified</span>
          </div>
        </div>

        {/* KPI 2: Pending Reimbursements */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Pending Claims</span>
          <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#D97706', marginTop: '0.35rem' }}>
            {formatCurrency(myPendingTotal)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#D97706', fontSize: '0.75rem', marginTop: '0.2rem' }}>
            <Clock size={13} />
            <span>{pendingClaims.length} awaiting manager</span>
          </div>
        </div>

        {/* KPI 3: Total Claimed */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Total Claims Submitted</span>
          <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#0F172A', marginTop: '0.35rem' }}>
            {formatCurrency(myTotalSpending)}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>{claims.length} total requests</span>
        </div>

        {/* KPI 4: Department Headroom */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Department Headroom</span>
          <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#3B82F6', marginTop: '0.35rem' }}>
            {formatCurrency(deptHeadroom)}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>
            Remaining in {departmentData?.departmentName || 'Dept'}
          </span>
        </div>

        {/* KPI 5: Rejected Claims */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Rejected Claims</span>
          <div style={{ fontSize: '1.45rem', fontWeight: '800', color: rejectedClaims.length > 0 ? '#DC2626' : '#64748B', marginTop: '0.35rem' }}>
            {rejectedClaims.length}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Require correction</span>
        </div>
      </div>

      {/* Claims Ledger Table */}
      <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1.5rem', boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>
              My Expense Submissions
            </h2>
            <p style={{ color: '#64748B', fontSize: '0.85rem', margin: '0.2rem 0 0 0' }}>
              Track approval progress, download payment receipts, and monitor claim resolutions.
            </p>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Expense Purpose</th>
                <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                <th style={{ padding: '0.75rem 1rem' }}>Date</th>
                <th style={{ padding: '0.75rem 1rem' }}>Payment Method</th>
                <th style={{ padding: '0.75rem 1rem' }}>Amount</th>
                <th style={{ padding: '0.75rem 1rem' }}>Approval Status</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {claims.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '2.5rem', textAlign: 'center', color: '#94A3B8' }}>
                    No expense claims submitted yet. Click "Submit Expense Claim" above to record a new business expense.
                  </td>
                </tr>
              ) : (
                claims.map(claim => {
                  const status = claim.approvalStatus || claim.status || 'PENDING';
                  return (
                    <tr key={claim.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ fontWeight: '600', color: '#0F172A' }}>{claim.title}</div>
                        {claim.description && (
                          <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                            {claim.description}
                          </div>
                        )}
                        {status === 'REJECTED' && claim.rejectionReason && (
                          <div style={{ marginTop: '0.25rem', fontSize: '0.75rem', color: '#DC2626', background: '#FEE2E2', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
                            Reason: {claim.rejectionReason}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span style={{ background: '#F1F5F9', color: '#475569', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '500' }}>
                          {claim.categoryName || 'General'}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', color: '#64748B', fontSize: '0.8rem' }}>
                        {claim.transactionDate || claim.date || '—'}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', color: '#334155', fontSize: '0.8rem' }}>
                        {claim.paymentMethod || 'Corporate Card'}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0F172A' }}>
                        {formatCurrency(claim.amount)}
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        {status === 'APPROVED' ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#DCFCE7', color: '#16A34A', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem', fontWeight: '700' }}>
                            <CheckCircle2 size={12} /> Approved
                          </span>
                        ) : status === 'REJECTED' ? (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#FEE2E2', color: '#DC2626', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem', fontWeight: '700' }}>
                            <XCircle size={12} /> Rejected
                          </span>
                        ) : (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', background: '#FEF3C7', color: '#D97706', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.72rem', fontWeight: '700' }}>
                            <Clock size={12} /> Pending Manager
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                        {status === 'PENDING' ? (
                          <button
                            onClick={() => handleDeleteClaim(claim.id)}
                            disabled={actionLoading}
                            style={{
                              background: '#FEE2E2',
                              border: 'none',
                              color: '#DC2626',
                              borderRadius: '6px',
                              padding: '0.3rem 0.6rem',
                              fontSize: '0.75rem',
                              fontWeight: '600',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.25rem'
                            }}
                          >
                            <Trash2 size={12} /> Cancel
                          </button>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>Locked</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Expense Claim Modal */}
      {isSubmitModalOpen && (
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
            maxWidth: '520px',
            width: '100%',
            padding: '1.75rem',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
          }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0F172A', margin: '0 0 0.25rem 0' }}>
              Submit New Expense Claim
            </h3>
            <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '1.25rem' }}>
              Submitting for department: <strong>{departmentData?.departmentName || 'Operations'}</strong>
            </p>

            <form onSubmit={handleSubmitExpense} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#334155', marginBottom: '0.3rem' }}>
                  Expense Title / Purpose *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AWS Production Bill, Client Lunch, Train Ticket"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#334155', marginBottom: '0.3rem' }}>
                    Amount (USD/INR) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="0.00"
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#334155', marginBottom: '0.3rem' }}>
                    Expense Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.transactionDate}
                    onChange={(e) => setFormData({ ...formData, transactionDate: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#334155', marginBottom: '0.3rem' }}>
                    Category *
                  </label>
                  <select
                    value={formData.categoryName}
                    onChange={(e) => setFormData({ ...formData, categoryName: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.85rem', outline: 'none', background: '#FFFFFF', boxSizing: 'border-box' }}
                  >
                    <option value="Software Subscriptions">Software Subscriptions</option>
                    <option value="Employee Travel">Employee Travel</option>
                    <option value="Equipment Purchases">Equipment Purchases</option>
                    <option value="Marketing Campaigns">Marketing Campaigns</option>
                    <option value="Office Supplies">Office Supplies</option>
                    <option value="Electricity and Internet">Electricity and Internet</option>
                    <option value="Staff Training">Staff Training</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#334155', marginBottom: '0.3rem' }}>
                    Payment Method *
                  </label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.85rem', outline: 'none', background: '#FFFFFF', boxSizing: 'border-box' }}
                  >
                    <option value="Corporate Card">Corporate Card</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Personal Reimbursement">Personal Reimbursement</option>
                    <option value="Direct Debit">Direct Debit</option>
                    <option value="Invoice">Corporate Invoice</option>
                  </select>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: '700', color: '#334155', marginBottom: '0.3rem' }}>
                  Business Justification / Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Detail the operational business reason for this expense..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  style={{ width: '100%', padding: '0.6rem 0.75rem', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.85rem', outline: 'none', boxSizing: 'border-box', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setIsSubmitModalOpen(false)}
                  style={{
                    padding: '0.55rem 1rem',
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
                  type="submit"
                  disabled={actionLoading}
                  style={{
                    padding: '0.55rem 1.25rem',
                    borderRadius: '6px',
                    background: '#10B981',
                    color: '#FFFFFF',
                    border: 'none',
                    fontWeight: '700',
                    fontSize: '0.825rem',
                    cursor: 'pointer'
                  }}
                >
                  {actionLoading ? 'Submitting...' : 'Submit Claim'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
