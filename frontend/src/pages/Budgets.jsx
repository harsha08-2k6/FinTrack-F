import React, { useState, useEffect } from 'react';
import { budgetApi } from '../services/budgetApi';
import { departmentApi } from '../services/departmentApi';
import { formatCurrency } from '../utils/formatCurrency';
import { useAuth } from '../context/AuthContext';
import { 
  DollarSign, 
  Plus, 
  Calendar, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  Sliders, 
  TrendingUp, 
  Layers, 
  Building2,
  PieChart
} from 'lucide-react';
import { Modal } from '../components/Modal';

export const Budgets = () => {
  const { user } = useAuth();
  const [budgets, setBudgets] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState('2026-11');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ departmentId: '1', budgetMonth: '2026-11', allocatedAmount: '' });
  const [saving, setSaving] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);

  const isAdmin = user?.role === 'ROLE_ADMIN';

  const loadData = async () => {
    setLoading(true);
    try {
      const [bData, dData] = await Promise.all([
        budgetApi.getDepartmentBudgets(selectedMonth),
        departmentApi.getAllDepartments()
      ]);
      setBudgets(bData || []);
      setDepartments(dData || []);
    } catch (err) {
      console.error('Failed to load budgets:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedMonth]);

  const handleAllocate = async (e) => {
    e.preventDefault();
    if (!formData.allocatedAmount || parseFloat(formData.allocatedAmount) <= 0) return;
    setSaving(true);
    try {
      await budgetApi.setDepartmentBudget({
        departmentId: parseInt(formData.departmentId, 10),
        budgetMonth: formData.budgetMonth,
        allocatedAmount: parseFloat(formData.allocatedAmount)
      });
      setFeedbackMsg({ type: 'success', text: 'Department budget assigned successfully.' });
      setIsModalOpen(false);
      await loadData();
    } catch (err) {
      setFeedbackMsg({ type: 'error', text: err.message || 'Failed to assign budget.' });
    } finally {
      setSaving(false);
      setTimeout(() => setFeedbackMsg(null), 4000);
    }
  };

  const totalAllocated = budgets.reduce((sum, b) => sum + (parseFloat(b.allocatedAmount) || 0), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + (parseFloat(b.spentAmount) || 0), 0);
  const totalRemaining = totalAllocated - totalSpent;
  const overallUtil = totalAllocated > 0 ? Math.round((totalSpent / totalAllocated) * 100) : 0;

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
              BUDGET RECONCILIATION
            </span>
            <span style={{ fontSize: '0.85rem', color: '#64748B' }}>
              Monthly Allocation & Thresholds
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: '0.35rem 0 0.15rem 0' }}>
            Department Budget Management
          </h1>
          <p style={{ margin: 0, color: '#64748B', fontSize: '0.95rem' }}>
            Allocate monthly department caps, monitor threshold alerts (80% & 100%), and track actual spend.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            style={{
              padding: '0.5rem 0.75rem',
              borderRadius: '8px',
              border: '1px solid #CBD5E1',
              fontSize: '0.875rem',
              fontWeight: '600',
              color: '#1E293B'
            }}
          />
          {isAdmin && (
            <button
              onClick={() => {
                setFormData({ departmentId: departments[0]?.id || '1', budgetMonth: selectedMonth, allocatedAmount: '' });
                setIsModalOpen(true);
              }}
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
              Set Department Budget
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem',
        marginBottom: '1.75rem'
      }}>
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.15rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Total Allocated Budget</span>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#0F172A', marginTop: '0.4rem' }}>{formatCurrency(totalAllocated)}</div>
          <span style={{ fontSize: '0.8rem', color: '#64748B' }}>For period: {selectedMonth}</span>
        </div>
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.15rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Total Approved Spend</span>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#2563EB', marginTop: '0.4rem' }}>{formatCurrency(totalSpent)}</div>
          <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Realized actuals</span>
        </div>
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.15rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Remaining Balance</span>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', color: totalRemaining >= 0 ? '#10B981' : '#EF4444', marginTop: '0.4rem' }}>{formatCurrency(totalRemaining)}</div>
          <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Available operational runway</span>
        </div>
        <div style={{ background: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '1.15rem' }}>
          <span style={{ fontSize: '0.75rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase' }}>Company Utilization</span>
          <div style={{ fontSize: '1.5rem', fontWeight: '800', color: overallUtil >= 100 ? '#EF4444' : overallUtil >= 80 ? '#F59E0B' : '#10B981', marginTop: '0.4rem' }}>{overallUtil}%</div>
          <span style={{ fontSize: '0.8rem', color: '#64748B' }}>Threshold alert status</span>
        </div>
      </div>

      {/* Department Budgets Table */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '12px',
        padding: '1.25rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
      }}>
        <h3 style={{ fontSize: '1.05rem', fontWeight: '800', color: '#0F172A', margin: '0 0 1rem 0' }}>
          Department Budget Utilization Breakdown ({selectedMonth})
        </h3>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Department</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Allocated Budget</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Actual Expenses</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Remaining</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700', width: '220px' }}>Budget Utilization</th>
                <th style={{ padding: '0.75rem 1rem', fontWeight: '700' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {budgets.map(b => {
                const allocated = parseFloat(b.allocatedAmount) || 1;
                const spent = parseFloat(b.spentAmount) || 0;
                const remaining = allocated - spent;
                const util = Math.round((spent / allocated) * 100);
                const isExceeded = util >= 100;
                const isWarning = util >= 80 && util < 100;

                return (
                  <tr key={b.departmentId || b.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '0.85rem 1rem', fontWeight: '700', color: '#0F172A', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Building2 size={16} color="#64748B" />
                      {b.departmentName || `Department #${b.departmentId}`}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', fontWeight: '600' }}>
                      {formatCurrency(allocated)}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', fontWeight: '600', color: '#2563EB' }}>
                      {formatCurrency(spent)}
                    </td>
                    <td style={{ padding: '0.85rem 1rem', fontWeight: '600', color: remaining >= 0 ? '#10B981' : '#EF4444' }}>
                      {formatCurrency(remaining)}
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem' }}>
                        <span>{util}%</span>
                      </div>
                      <div style={{ height: '7px', background: '#F1F5F9', borderRadius: '4px', overflow: 'hidden' }}>
                        <div style={{
                          width: `${Math.min(100, util)}%`,
                          height: '100%',
                          background: isExceeded ? '#EF4444' : isWarning ? '#F59E0B' : '#10B981',
                          borderRadius: '4px'
                        }} />
                      </div>
                    </td>
                    <td style={{ padding: '0.85rem 1rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '6px',
                        fontSize: '0.75rem',
                        fontWeight: '700',
                        background: isExceeded ? '#FEF2F2' : isWarning ? '#FFFBEB' : '#F0FDF4',
                        color: isExceeded ? '#DC2626' : isWarning ? '#D97706' : '#16A34A'
                      }}>
                        {isExceeded ? 'BUDGET EXCEEDED' : isWarning ? 'WARNING (>=80%)' : 'NORMAL'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Allocation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Allocate Monthly Department Budget"
      >
        <form onSubmit={handleAllocate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem' }}>
              Select Department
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
              Budget Month (YYYY-MM)
            </label>
            <input
              type="month"
              required
              value={formData.budgetMonth}
              onChange={(e) => setFormData({ ...formData, budgetMonth: e.target.value })}
              style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.875rem' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.35rem' }}>
              Allocated Budget Amount (₹) *
            </label>
            <input
              type="number"
              step="1000"
              required
              placeholder="e.g. 100000"
              value={formData.allocatedAmount}
              onChange={(e) => setFormData({ ...formData, allocatedAmount: e.target.value })}
              style={{ width: '100%', padding: '0.55rem 0.75rem', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.875rem' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              style={{ padding: '0.55rem 1rem', borderRadius: '6px', border: '1px solid #CBD5E1', background: '#FFFFFF', cursor: 'pointer', fontWeight: '600' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{ padding: '0.55rem 1.25rem', borderRadius: '6px', border: 'none', background: '#0F172A', color: '#FFFFFF', cursor: 'pointer', fontWeight: '600' }}
            >
              {saving ? 'Allocating...' : 'Confirm Allocation'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
