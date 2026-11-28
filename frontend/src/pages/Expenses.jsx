import React, { useState, useEffect } from 'react';
import { businessExpenseApi } from '../services/businessExpenseApi';
import { departmentApi } from '../services/departmentApi';
import { categoryService } from '../services/categoryService';
import { formatCurrency } from '../utils/formatCurrency';
import { formatDate } from '../utils/formatDate';
import { useAuth } from '../context/AuthContext';
import { Modal } from '../components/Modal';
import {
  Receipt,
  Search,
  Plus,
  Filter,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  Calendar,
  DollarSign,
  Download,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  Tag
} from 'lucide-react';

export const Expenses = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ALL'); // ALL, PENDING, APPROVED, REJECTED
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  // Submit Expense Modal
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    departmentId: user?.departmentId ? String(user.departmentId) : '',
    categoryId: '',
    paymentMethod: 'Corporate Card',
    transactionDate: new Date().toISOString().slice(0, 10),
    description: ''
  });

  // Rejection Reason Modal
  const [rejectingExpenseId, setRejectingExpenseId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('Non-compliant claim outside operational budget guidelines');
  const [rejecting, setRejecting] = useState(false);

  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const isManagerOrAdmin = user?.role === 'ROLE_MANAGER' || user?.role === 'ROLE_ADMIN';

  const loadData = async () => {
    setLoading(true);
    try {
      const [expData, depts, cats] = await Promise.all([
        businessExpenseApi.getExpenses({
          departmentId: selectedDept === 'ALL' ? null : selectedDept,
          status: selectedStatus === 'ALL' ? null : selectedStatus
        }),
        departmentApi.getAllDepartments(),
        categoryService.getCategories().catch(() => [])
      ]);
      setExpenses(expData || []);
      setDepartments(depts || []);
      setCategories(cats || []);
    } catch (err) {
      console.error('Failed to load business expenses:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedDept, selectedStatus]);

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.amount) return;
    setSubmitting(true);
    try {
      await businessExpenseApi.createExpense({
        title: formData.title.trim(),
        amount: parseFloat(formData.amount),
        departmentId: parseInt(formData.departmentId, 10),
        categoryId: parseInt(formData.categoryId, 10),
        paymentMethod: formData.paymentMethod,
        transactionDate: formData.transactionDate,
        description: formData.description.trim()
      });
      setFeedbackMsg({ type: 'success', text: 'Business expense submitted for managerial approval.' });
      setIsSubmitModalOpen(false);
      setFormData({
        title: '',
        amount: '',
        departmentId: departments[0]?.id || '1',
        categoryId: '1',
        paymentMethod: 'Corporate Card',
        transactionDate: new Date().toISOString().slice(0, 10),
        description: ''
      });
      await loadData();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Submission failed.' });
    } finally {
      setSubmitting(false);
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  const handleApprove = async (id) => {
    try {
      await businessExpenseApi.approveExpense(id);
      setFeedbackMsg({ type: 'success', text: `Expense #${id} approved successfully.` });
      await loadData();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Approval failed.' });
    } finally {
      setTimeout(() => setFeedbackMsg(null), 3000);
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectingExpenseId) return;
    setRejecting(true);
    try {
      await businessExpenseApi.rejectExpense(rejectingExpenseId, rejectionReason);
      setFeedbackMsg({ type: 'success', text: `Expense #${rejectingExpenseId} marked as REJECTED.` });
      setRejectingExpenseId(null);
      await loadData();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Rejection failed.' });
    } finally {
      setRejecting(false);
      setTimeout(() => setFeedbackMsg(null), 3000);
    }
  };

  const filtered = expenses.filter(exp => {
    const titleMatch = (exp.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                       (exp.employeeName || '').toLowerCase().includes(searchQuery.toLowerCase());
    const deptMatch = selectedDept === 'ALL' || String(exp.departmentId) === String(selectedDept);
    const statusMatch = selectedStatus === 'ALL' || exp.approvalStatus === selectedStatus;
    const catMatch = selectedCategory === 'ALL' || String(exp.categoryId) === String(selectedCategory);
    return titleMatch && deptMatch && statusMatch && catMatch;
  });

  const exportCSV = () => {
    const headers = 'ID,Title,Employee,Department,Category,Amount,Date,Payment Method,Status\n';
    const rows = filtered.map(e => 
      `"${e.id}","${e.title}","${e.employeeName || 'Staff'}","${e.departmentName || 'General'}","${e.categoryName || 'General'}",${e.amount},"${e.transactionDate}","${e.paymentMethod || 'Card'}","${e.approvalStatus}"`
    ).join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Corporate-Expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ padding: '1.5rem', maxWidth: '1440px', margin: '0 auto', color: '#0F172A' }}>
      {/* Header */}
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span style={{ background: '#0F172A', color: '#10B981', padding: '0.2rem 0.6rem', borderRadius: '6px', fontSize: '0.72rem', fontWeight: '700' }}>
              EXPENSE MANAGEMENT & APPROVAL WORKFLOW
            </span>
            <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
              Corporate Ledger
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: '0.35rem 0 0.15rem 0' }}>
            Business Expense Claims
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.95rem' }}>
            Submit business purchases, reconcile departmental claims, and authorize operational expenditures.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <button
            onClick={exportCSV}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              padding: '0.55rem 0.85rem',
              fontSize: '0.825rem',
              fontWeight: '600',
              color: '#334155',
              cursor: 'pointer'
            }}
          >
            <Download size={15} />
            Export CSV
          </button>
          <button
            onClick={() => setIsSubmitModalOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: '#0F172A',
              border: 'none',
              borderRadius: '8px',
              padding: '0.55rem 1rem',
              fontSize: '0.85rem',
              fontWeight: '600',
              color: '#FFFFFF',
              cursor: 'pointer'
            }}
          >
            <Plus size={16} />
            Submit Expense Claim
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedbackMsg && (
        <div style={{
          padding: '0.75rem 1rem',
          borderRadius: '8px',
          marginBottom: '1.25rem',
          background: feedbackMsg.type === 'success' ? '#ECFDF5' : '#FEF2F2',
          border: feedbackMsg.type === 'success' ? '1px solid #A7F3D0' : '1px solid #FECACA',
          color: feedbackMsg.type === 'success' ? '#065F46' : '#991B1B',
          fontSize: '0.875rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem'
        }}>
          {feedbackMsg.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      {/* Filter Toolbar */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '10px',
        padding: '1rem',
        marginBottom: '1.5rem',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '0.85rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flex: 1, minWidth: '220px', background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: '6px', padding: '0.45rem 0.75rem' }}>
          <Search size={16} color="#94A3B8" />
          <input
            type="text"
            placeholder="Search claim title or employee..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '0.85rem' }}
          />
        </div>

        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          style={{ padding: '0.45rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.85rem', fontWeight: '600' }}
        >
          <option value="ALL">All Departments</option>
          {departments.map(d => (
            <option key={d.id} value={d.id}>{d.departmentName}</option>
          ))}
        </select>

        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          style={{ padding: '0.45rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.85rem', fontWeight: '600' }}
        >
          <option value="ALL">All Approval Statuses</option>
          <option value="PENDING">Pending Approval</option>
          <option value="APPROVED">Approved Only</option>
          <option value="REJECTED">Rejected Claims</option>
        </select>
      </div>

      {/* Expense Ledger Table */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '12px',
        padding: '1.25rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#0F172A', margin: 0 }}>
            Operational Expense Register ({filtered.length} Claims)
          </h3>
          <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
            Audited & Timestamped Ledger
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>ID</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Expense Title / Claim</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Employee</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Department</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Category</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Amount</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Date</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Status</th>
                {isManagerOrAdmin && <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Workflow Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(exp => {
                const status = exp.approvalStatus || 'PENDING';
                const isPending = status === 'PENDING';
                const isApproved = status === 'APPROVED';
                const isRejected = status === 'REJECTED';

                return (
                  <tr key={exp.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '0.85rem 1rem', color: '#64748B', fontWeight: '600' }}>
                      #{exp.id}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0F172A' }}>
                      {exp.title}
                      {exp.rejectionReason && (
                        <span style={{ display: 'block', fontSize: '0.75rem', color: '#DC2626', fontWeight: '500', marginTop: '2px' }}>
                          Reason: {exp.rejectionReason}
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: '#334155' }}>
                      {exp.employeeName || 'Staff Member'}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: '#475569', fontWeight: '600' }}>
                      {exp.departmentName || `Dept #${exp.departmentId || 1}`}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: '#475569' }}>
                      {exp.categoryName || 'General Expense'}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', fontWeight: '800', color: '#0F172A' }}>
                      {formatCurrency(exp.amount)}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', color: '#64748B' }}>
                      {exp.transactionDate}
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.3rem',
                        padding: '0.2rem 0.6rem',
                        borderRadius: '6px',
                        fontSize: '0.725rem',
                        fontWeight: '700',
                        background: isApproved ? '#ECFDF5' : isPending ? '#FFFBEB' : '#FEF2F2',
                        color: isApproved ? '#065F46' : isPending ? '#B45309' : '#991B1B'
                      }}>
                        {isApproved && <CheckCircle2 size={12} />}
                        {isPending && <Clock size={12} />}
                        {isRejected && <XCircle size={12} />}
                        {status}
                      </span>
                    </td>
                    {isManagerOrAdmin && (
                      <td style={{ padding: '0.85rem 1rem' }}>
                        {isPending ? (
                          <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                              onClick={() => handleApprove(exp.id)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                                background: '#10B981',
                                border: 'none',
                                color: '#FFFFFF',
                                padding: '0.3rem 0.6rem',
                                borderRadius: '5px',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                cursor: 'pointer'
                              }}
                            >
                              <CheckCircle2 size={12} /> Approve
                            </button>
                            <button
                              onClick={() => {
                                setRejectingExpenseId(exp.id);
                                setRejectionReason('Non-compliant claim outside operational budget guidelines');
                              }}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem',
                                background: '#EF4444',
                                border: 'none',
                                color: '#FFFFFF',
                                padding: '0.3rem 0.6rem',
                                borderRadius: '5px',
                                fontSize: '0.75rem',
                                fontWeight: '700',
                                cursor: 'pointer'
                              }}
                            >
                              <XCircle size={12} /> Reject
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.75rem', color: '#94A3B8' }}>
                            {isApproved ? 'Approved' : 'Rejected'}
                          </span>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submit Expense Modal */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Submit New Business Expense Claim"
      >
        <form onSubmit={handleCreateExpense} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem' }}>
              Expense Title / Purpose *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. AWS Production Hosting, Client Travel, Office Supplies"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.875rem' }}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem' }}>
                Amount (₹) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="e.g. 25000"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.875rem' }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem' }}>
                Expense Date *
              </label>
              <input
                type="date"
                required
                value={formData.transactionDate}
                onChange={(e) => setFormData({ ...formData, transactionDate: e.target.value })}
                style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.875rem' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem' }}>
                Department *
              </label>
              <select
                value={formData.departmentId}
                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.875rem' }}
              >
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.departmentName}</option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem' }}>
                Payment Method
              </label>
              <select
                value={formData.paymentMethod}
                onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.875rem' }}
              >
                <option value="Corporate Card">Corporate Card</option>
                <option value="Bank Transfer">Bank Transfer</option>
                <option value="Direct Debit">Direct Debit</option>
                <option value="Invoice">Corporate Invoice</option>
                <option value="Reimbursement">Employee Reimbursement</option>
              </select>
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem' }}>
              Business Justification / Description
            </label>
            <textarea
              rows={3}
              placeholder="Provide context or project code for approval..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.875rem' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsSubmitModalOpen(false)}
              style={{ padding: '0.55rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer', fontWeight: '600' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              style={{ padding: '0.55rem 1.25rem', borderRadius: '6px', border: 'none', background: '#0F172A', color: '#FFFFFF', cursor: 'pointer', fontWeight: '600' }}
            >
              {submitting ? 'Submitting...' : 'Submit Claim'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Reject Modal */}
      <Modal
        isOpen={Boolean(rejectingExpenseId)}
        onClose={() => setRejectingExpenseId(null)}
        title={`Reject Expense Claim #${rejectingExpenseId}`}
      >
        <form onSubmit={handleConfirmReject} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <p style={{ margin: 0, fontSize: '0.875rem', color: '#475569' }}>
            Please state the official corporate reason for rejecting this claim. This reason will be logged on the employee's ledger.
          </p>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem' }}>
              Rejection Reason *
            </label>
            <textarea
              rows={3}
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.875rem' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button
              type="button"
              onClick={() => setRejectingExpenseId(null)}
              style={{ padding: '0.55rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer', fontWeight: '600' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={rejecting}
              style={{ padding: '0.55rem 1.25rem', borderRadius: '6px', border: 'none', background: '#EF4444', color: '#FFFFFF', cursor: 'pointer', fontWeight: '600' }}
            >
              {rejecting ? 'Rejecting...' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
