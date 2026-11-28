import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { businessExpenseApi } from '../services/businessExpenseApi';
import { departmentApi } from '../services/departmentApi';
import { budgetApi } from '../services/budgetApi';
import { formatCurrency } from '../utils/formatCurrency';
import { 
  Building2, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle, 
  RefreshCw, 
  Search, 
  Filter, 
  Check, 
  X, 
  PieChart as PieChartIcon, 
  FileText, 
  AlertCircle,
  ShieldAlert,
  ChevronRight,
  User,
  Calendar
} from 'lucide-react';

export const ManagerDashboard = ({ onNavigateReports, onNavigateBudgets }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  
  // Data states
  const [claims, setClaims] = useState([]);
  const [departmentData, setDepartmentData] = useState(null);
  const [budgetData, setBudgetData] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState('2026-11');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Rejection modal
  const [rejectClaimId, setRejectClaimId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const loadManagerData = async () => {
    setLoading(true);
    setError('');
    try {
      const deptId = user?.departmentId || 1;
      const [expensesList, allDepts, budgetsList] = await Promise.all([
        businessExpenseApi.getExpenses({ departmentId: deptId }).catch(() => []),
        departmentApi.getAllDepartments().catch(() => []),
        budgetApi.getDepartmentBudgets(selectedMonth).catch(() => [])
      ]);

      setClaims(Array.isArray(expensesList) ? expensesList : []);

      const currentDept = (allDepts || []).find(d => String(d.id) === String(deptId)) || {
        id: deptId,
        departmentName: user?.departmentName || 'Operations',
        budget: 500000
      };
      setDepartmentData(currentDept);

      const currentBudget = (budgetsList || []).find(b => String(b.departmentId) === String(deptId)) || {
        allocatedAmount: currentDept.budget || 500000,
        spentAmount: 0
      };
      setBudgetData(currentBudget);
    } catch (err) {
      console.error('Failed to load manager dashboard:', err);
      setError('Unable to load department financial metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadManagerData();
  }, [user, selectedMonth]);

  const handleApprove = async (claim) => {
    if (claim.userId && user?.id && String(claim.userId) === String(user.id)) {
      alert('Policy Restriction: Department managers cannot approve their own expense claims. This claim must be reviewed by a Corporate Administrator.');
      return;
    }

    if (!window.confirm(`Approve expense claim "${claim.title}" for ${formatCurrency(claim.amount)}?`)) {
      return;
    }

    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await businessExpenseApi.approveExpense(claim.id);
      setSuccessMsg(`Expense claim #${claim.id} approved successfully!`);
      await loadManagerData();
    } catch (err) {
      setError(err.message || 'Failed to approve expense claim.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleOpenReject = (claim) => {
    setRejectClaimId(claim.id);
    setRejectionReason('Expense does not meet corporate department spending guidelines.');
  };

  const handleConfirmReject = async () => {
    if (!rejectClaimId) return;
    setActionLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await businessExpenseApi.rejectExpense(rejectClaimId, rejectionReason);
      setSuccessMsg(`Expense claim #${rejectClaimId} has been rejected.`);
      setRejectClaimId(null);
      await loadManagerData();
    } catch (err) {
      setError(err.message || 'Failed to reject expense claim.');
    } finally {
      setActionLoading(false);
    }
  };

  // Metrics calculations
  const approvedClaims = claims.filter(c => (c.approvalStatus || c.status) === 'APPROVED');
  const pendingClaims = claims.filter(c => (c.approvalStatus || c.status) === 'PENDING');
  const rejectedClaims = claims.filter(c => (c.approvalStatus || c.status) === 'REJECTED');

  const totalSpent = approvedClaims.reduce((sum, c) => sum + (parseFloat(c.amount) || 0), 0);
  const allocatedBudget = parseFloat(budgetData?.allocatedAmount || departmentData?.budget || 500000);
  const remainingBudget = allocatedBudget - totalSpent;
  const utilization = allocatedBudget > 0 ? Math.round((totalSpent / allocatedBudget) * 100) : 0;

  // Category Breakdown
  const categoryTotals = approvedClaims.reduce((acc, c) => {
    const cat = c.categoryName || 'General';
    acc[cat] = (acc[cat] || 0) + (parseFloat(c.amount) || 0);
    return acc;
  }, {});

  // Filtered claims table
  const filteredClaims = claims.filter(claim => {
    const status = claim.approvalStatus || claim.status || 'PENDING';
    if (statusFilter !== 'ALL' && status !== statusFilter) return false;
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      const title = (claim.title || '').toLowerCase();
      const emp = (claim.employeeName || '').toLowerCase();
      const cat = (claim.categoryName || '').toLowerCase();
      return title.includes(term) || emp.includes(term) || cat.includes(term);
    }
    return true;
  });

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
            <span style={{ background: '#0F172A', color: '#38BDF8', padding: '0.2rem 0.65rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700' }}>
              DEPARTMENT PORTAL
            </span>
            <span style={{ background: '#E0F2FE', color: '#0369A1', padding: '0.2rem 0.65rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700' }}>
              {departmentData?.departmentName || user?.departmentName || 'Operations'} Department
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: '0.2rem 0' }}>
            Manager Expense & Budget Oversight
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.9rem' }}>
            Signed in as <strong>{user?.fullName || user?.username}</strong> ({user?.designation || 'Department Manager'})
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: '8px', padding: '0.4rem 0.65rem' }}>
            <Calendar size={15} color="#64748B" />
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{ border: 'none', outline: 'none', fontSize: '0.825rem', fontWeight: '600', color: '#1E293B' }}
            />
          </div>

          <button
            onClick={loadManagerData}
            disabled={loading || actionLoading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              padding: '0.5rem 0.85rem',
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

      {/* Alert Banners */}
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
        {/* KPI 1: Allocated Budget */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Department Budget</span>
          <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#0F172A', marginTop: '0.35rem' }}>
            {formatCurrency(allocatedBudget)}
          </div>
          <span style={{ fontSize: '0.75rem', color: '#64748B' }}>Monthly authorized limit</span>
        </div>

        {/* KPI 2: Approved Spend */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Approved Spend</span>
          <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#10B981', marginTop: '0.35rem' }}>
            {formatCurrency(totalSpent)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#059669', fontSize: '0.75rem', marginTop: '0.2rem' }}>
            <CheckCircle2 size={13} />
            <span>{approvedClaims.length} approved claims</span>
          </div>
        </div>

        {/* KPI 3: Remaining Runway */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Remaining Runway</span>
          <div style={{ fontSize: '1.45rem', fontWeight: '800', color: remainingBudget >= 0 ? '#0F172A' : '#EF4444', marginTop: '0.35rem' }}>
            {formatCurrency(remainingBudget)}
          </div>
          <span style={{ fontSize: '0.75rem', color: remainingBudget >= 0 ? '#10B981' : '#EF4444' }}>
            {remainingBudget >= 0 ? 'Surplus balance' : 'Over budget'}
          </span>
        </div>

        {/* KPI 4: Utilization */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Budget Utilization</span>
          <div style={{ fontSize: '1.45rem', fontWeight: '800', color: utilization >= 100 ? '#EF4444' : utilization >= 80 ? '#F59E0B' : '#10B981', marginTop: '0.35rem' }}>
            {utilization}%
          </div>
          <div style={{ width: '100%', height: '6px', background: '#F1F5F9', borderRadius: '3px', marginTop: '0.45rem', overflow: 'hidden' }}>
            <div style={{
              width: `${Math.min(utilization, 100)}%`,
              height: '100%',
              background: utilization >= 100 ? '#EF4444' : utilization >= 80 ? '#F59E0B' : '#10B981'
            }} />
          </div>
        </div>

        {/* KPI 5: Pending Claims */}
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.72rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Awaiting Approval</span>
          <div style={{ fontSize: '1.45rem', fontWeight: '800', color: '#D97706', marginTop: '0.35rem' }}>
            {pendingClaims.length} Claims
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#D97706', fontSize: '0.75rem', marginTop: '0.2rem' }}>
            <Clock size={13} />
            <span>Requires review</span>
          </div>
        </div>
      </div>

      {/* Threshold Warning Banner */}
      {utilization >= 80 && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.85rem 1.25rem',
          background: utilization >= 100 ? '#FEF2F2' : '#FFFBEB',
          border: `1px solid ${utilization >= 100 ? '#FECACA' : '#FDE68A'}`,
          borderRadius: '10px',
          color: utilization >= 100 ? '#991B1B' : '#92400E',
          marginBottom: '1.75rem'
        }}>
          <AlertTriangle size={20} color={utilization >= 100 ? '#DC2626' : '#D97706'} />
          <div>
            <strong>{utilization >= 100 ? 'Budget Threshold Exceeded!' : 'Budget Warning Threshold (≥ 80%) reached'}</strong>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.825rem' }}>
              {departmentData?.departmentName} has spent {utilization}% of allocated monthly capital. New expense submissions should be scrutinized closely.
            </p>
          </div>
        </div>
      )}

      {/* Claims Approval & Department Spend Section */}
      <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1.5rem', marginBottom: '2rem', boxShadow: '0 1px 4px rgba(0,0,0,0.03)' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>
              Department Expense Claims
            </h2>
            <p style={{ color: '#64748B', fontSize: '0.85rem', margin: '0.2rem 0 0 0' }}>
              Review, approve, or reject employee expense claims for {departmentData?.departmentName || 'your department'}.
            </p>
          </div>

          {/* Status Tabs */}
          <div style={{ display: 'flex', gap: '0.35rem', background: '#F1F5F9', padding: '0.25rem', borderRadius: '8px' }}>
            {[
              { id: 'ALL', label: 'All Claims' },
              { id: 'PENDING', label: `Pending (${pendingClaims.length})` },
              { id: 'APPROVED', label: 'Approved' },
              { id: 'REJECTED', label: 'Rejected' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                style={{
                  padding: '0.35rem 0.75rem',
                  borderRadius: '6px',
                  border: 'none',
                  fontSize: '0.78rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  background: statusFilter === tab.id ? '#0F172A' : 'transparent',
                  color: statusFilter === tab.id ? '#FFFFFF' : '#475569'
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div style={{ position: 'relative', marginBottom: '1rem', maxWidth: '380px' }}>
          <input
            type="text"
            placeholder="Search by title, employee, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              width: '100%',
              padding: '0.55rem 0.75rem 0.55rem 2.2rem',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              fontSize: '0.85rem',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
          <Search size={15} color="#94A3B8" style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)' }} />
        </div>

        {/* Claims Table */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '0.75rem', textTransform: 'uppercase' }}>
                <th style={{ padding: '0.75rem 1rem' }}>Claim / Purpose</th>
                <th style={{ padding: '0.75rem 1rem' }}>Employee</th>
                <th style={{ padding: '0.75rem 1rem' }}>Category</th>
                <th style={{ padding: '0.75rem 1rem' }}>Date</th>
                <th style={{ padding: '0.75rem 1rem' }}>Amount</th>
                <th style={{ padding: '0.75rem 1rem' }}>Status</th>
                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClaims.length === 0 ? (
                <tr>
                  <td colSpan={7} style={{ padding: '2.5rem', textAlign: 'center', color: '#94A3B8' }}>
                    No expense claims found matching the current criteria.
                  </td>
                </tr>
              ) : (
                filteredClaims.map(claim => {
                  const status = claim.approvalStatus || claim.status || 'PENDING';
                  const isSelfClaim = claim.userId && user?.id && String(claim.userId) === String(user.id);
                  
                  return (
                    <tr key={claim.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ fontWeight: '600', color: '#0F172A' }}>{claim.title}</div>
                        {claim.description && (
                          <div style={{ fontSize: '0.75rem', color: '#64748B', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {claim.description}
                          </div>
                        )}
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: '500', color: '#334155' }}>
                          <User size={13} color="#94A3B8" />
                          <span>{claim.employeeName || 'Department Member'}</span>
                        </div>
                      </td>
                      <td style={{ padding: '0.85rem 1rem' }}>
                        <span style={{ background: '#F1F5F9', color: '#475569', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '500' }}>
                          {claim.categoryName || 'General'}
                        </span>
                      </td>
                      <td style={{ padding: '0.85rem 1rem', color: '#64748B', fontSize: '0.8rem' }}>
                        {claim.transactionDate || claim.date || '—'}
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
                            <Clock size={12} /> Pending Review
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '0.85rem 1rem', textAlign: 'right' }}>
                        {status === 'PENDING' ? (
                          isSelfClaim ? (
                            <span style={{ fontSize: '0.72rem', color: '#94A3B8', fontStyle: 'italic' }}>
                              Self-Claim (Admin Review)
                            </span>
                          ) : (
                            <div style={{ display: 'inline-flex', gap: '0.4rem', justifyContent: 'flex-end' }}>
                              <button
                                onClick={() => handleApprove(claim)}
                                disabled={actionLoading}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.25rem',
                                  background: '#10B981',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  borderRadius: '6px',
                                  padding: '0.35rem 0.65rem',
                                  fontSize: '0.75rem',
                                  fontWeight: '700',
                                  cursor: 'pointer'
                                }}
                              >
                                <Check size={12} /> Approve
                              </button>
                              <button
                                onClick={() => handleOpenReject(claim)}
                                disabled={actionLoading}
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: '0.25rem',
                                  background: '#EF4444',
                                  color: '#FFFFFF',
                                  border: 'none',
                                  borderRadius: '6px',
                                  padding: '0.35rem 0.65rem',
                                  fontSize: '0.75rem',
                                  fontWeight: '700',
                                  cursor: 'pointer'
                                }}
                              >
                                <X size={12} /> Reject
                              </button>
                            </div>
                          )
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                            {status === 'APPROVED' ? `Audited` : 'Dismissed'}
                          </span>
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

      {/* Category Breakdown & Department Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.25rem' }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0F172A', margin: '0 0 1rem 0' }}>
            Department Spending by Category
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {Object.keys(categoryTotals).length === 0 ? (
              <p style={{ color: '#94A3B8', fontSize: '0.85rem' }}>No approved expenses recorded yet.</p>
            ) : (
              Object.entries(categoryTotals).map(([cat, amount]) => {
                const pct = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;
                return (
                  <div key={cat}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.825rem', marginBottom: '0.25rem' }}>
                      <span style={{ fontWeight: '600', color: '#334155' }}>{cat}</span>
                      <span style={{ fontWeight: '700', color: '#0F172A' }}>{formatCurrency(amount)} ({pct}%)</span>
                    </div>
                    <div style={{ width: '100%', height: '6px', background: '#F1F5F9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: '#3B82F6' }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '12px', padding: '1.25rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '800', color: '#0F172A', margin: '0 0 1rem 0' }}>
            Manager Quick Actions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <button
              onClick={onNavigateReports}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: '#1E293B',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <FileText size={16} color="#3B82F6" />
                <span>Generate Department Spending Report</span>
              </div>
              <ChevronRight size={15} color="#94A3B8" />
            </button>

            <button
              onClick={onNavigateBudgets}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.75rem 1rem',
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: '600',
                color: '#1E293B',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <DollarSign size={16} color="#10B981" />
                <span>Department Budget Allocations</span>
              </div>
              <ChevronRight size={15} color="#94A3B8" />
            </button>
          </div>
        </div>
      </div>

      {/* Rejection Modal */}
      {rejectClaimId && (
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
            <h3 style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0F172A', margin: '0 0 0.5rem 0' }}>
              Reject Expense Claim #{rejectClaimId}
            </h3>
            <p style={{ color: '#64748B', fontSize: '0.85rem', marginBottom: '1rem' }}>
              Specify the reason for rejection. This feedback will be recorded in the audit log and visible to the employee.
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
                resize: 'vertical',
                marginBottom: '1.25rem'
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
              <button
                onClick={() => setRejectClaimId(null)}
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
    </div>
  );
};
