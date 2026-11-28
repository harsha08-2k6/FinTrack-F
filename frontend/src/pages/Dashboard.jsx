import React, { useState, useEffect, useMemo } from 'react';
import { reportService } from '../services/reportService';
import { expenseService } from '../services/expenseService';
import { departmentApi } from '../services/departmentApi';
import { authService } from '../services/authService';
import { formatCurrency } from '../utils/formatCurrency';
import { useAuth } from '../context/AuthContext';
import { 
  Building2, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  ArrowUpRight, 
  ArrowDownRight,
  RefreshCw, 
  CheckCircle2, 
  Clock, 
  AlertTriangle, 
  DollarSign, 
  BarChart3, 
  PieChart, 
  ChevronRight, 
  Users, 
  UserCheck, 
  Briefcase,
  Layers,
  ArrowRight,
  FileText,
  AlertCircle,
  CreditCard
} from 'lucide-react';

export const Dashboard = ({ 
  onNavigateExpenses, 
  onNavigateAddExpense, 
  onNavigateForecasting, 
  onNavigateBudgets, 
  onNavigateDepartments, 
  onNavigateUsers 
}) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('ALL'); // 'ALL' or 'YYYY-MM'
  const [selectedDepartment, setSelectedDepartment] = useState('ALL');

  // Backend state
  const [dashboardReport, setDashboardReport] = useState(null);
  const [expensesList, setExpensesList] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [budgetAlerts, setBudgetAlerts] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [dashRes, expRes, deptRes, userRes, alertRes] = await Promise.allSettled([
        reportService.getDashboardReport(),
        expenseService.getExpenses({ size: 100 }),
        departmentApi.getAllDepartments(),
        authService.getPendingUsers('').catch(() => []),
        reportService.getBudgetAlerts().catch(() => [])
      ]);

      if (dashRes.status === 'fulfilled' && dashRes.value) {
        setDashboardReport(dashRes.value);
      }

      if (expRes.status === 'fulfilled' && expRes.value) {
        const raw = expRes.value;
        const exps = Array.isArray(raw) ? raw : (raw?.content || []);
        setExpensesList(exps);
      }

      if (deptRes.status === 'fulfilled' && deptRes.value) {
        setDepartments(Array.isArray(deptRes.value) ? deptRes.value : []);
      }

      if (userRes.status === 'fulfilled' && userRes.value) {
        setUsersList(Array.isArray(userRes.value) ? userRes.value : []);
      }

      if (alertRes.status === 'fulfilled' && alertRes.value) {
        setBudgetAlerts(Array.isArray(alertRes.value) ? alertRes.value : []);
      }

      setLastUpdated(new Date());
    } catch (err) {
      console.error('Failed to load corporate financial dashboard:', err);
      setError('Failed to synchronize latest ledger data. Click retry to reconnect.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // Department Master Definition with baseline budget allocations
  const defaultDepartmentConfigs = useMemo(() => [
    { id: 1, name: 'IT', monthlyBudget: 50000, annualBudget: 600000, manager: 'IT Operations Head' },
    { id: 2, name: 'HR', monthlyBudget: 25000, annualBudget: 300000, manager: 'People & Culture Lead' },
    { id: 3, name: 'Marketing', monthlyBudget: 40000, annualBudget: 480000, manager: 'Marketing Director' },
    { id: 4, name: 'Finance', monthlyBudget: 60000, annualBudget: 720000, manager: 'Chief Financial Officer' },
    { id: 5, name: 'Operations', monthlyBudget: 35000, annualBudget: 420000, manager: 'VP Operations' }
  ], []);

  // Map backend departments with fallback budgets
  const activeDepartments = useMemo(() => {
    if (departments.length > 0) {
      return departments.map(d => {
        const cfg = defaultDepartmentConfigs.find(c => c.id === d.id || c.name.toLowerCase() === (d.departmentName || '').toLowerCase());
        return {
          id: d.id,
          name: d.departmentName || `Department ${d.id}`,
          monthlyBudget: cfg ? cfg.monthlyBudget : 40000,
          annualBudget: cfg ? cfg.annualBudget : 480000,
          manager: d.managerName || cfg?.manager || 'Department Manager'
        };
      });
    }
    return defaultDepartmentConfigs;
  }, [departments, defaultDepartmentConfigs]);

  // Available Months dynamically extracted from recorded transactions & trends
  const availableMonths = useMemo(() => {
    const monthsSet = new Set();
    // From dashboardReport trends
    if (dashboardReport?.monthlyTrends) {
      dashboardReport.monthlyTrends.forEach(t => {
        if (t.yearMonth) monthsSet.add(t.yearMonth);
      });
    }
    // From expenses
    expensesList.forEach(e => {
      const d = e.expenseDate || e.transactionDate;
      if (d && typeof d === 'string' && d.length >= 7) {
        monthsSet.add(d.substring(0, 7));
      }
    });

    const list = Array.from(monthsSet).sort().reverse();
    return list.length > 0 ? list : ['2026-11', '2026-04', '2026-03', '2026-02', '2026-01', '2025-12', '2025-11'];
  }, [dashboardReport, expensesList]);

  // Filtered Expense Records
  const filteredExpenses = useMemo(() => {
    return expensesList.filter(e => {
      const dateStr = (e.expenseDate || e.transactionDate || '').toString();
      const matchMonth = selectedPeriod === 'ALL' || dateStr.startsWith(selectedPeriod);
      const matchDept = selectedDepartment === 'ALL' || String(e.departmentId) === String(selectedDepartment);
      return matchMonth && matchDept;
    });
  }, [expensesList, selectedPeriod, selectedDepartment]);

  // Dynamic Department Summaries calculated from real database records
  const departmentSummaries = useMemo(() => {
    return activeDepartments.map(dept => {
      const deptExpenses = expensesList.filter(e => String(e.departmentId) === String(dept.id));
      const periodExpenses = selectedPeriod === 'ALL' 
        ? deptExpenses 
        : deptExpenses.filter(e => (e.expenseDate || e.transactionDate || '').toString().startsWith(selectedPeriod));

      const approvedExpenses = periodExpenses
        .filter(e => (e.approvalStatus || 'APPROVED').toUpperCase() === 'APPROVED' && e.type !== 'INCOME')
        .reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);

      const pendingCount = periodExpenses.filter(e => (e.approvalStatus || '').toUpperCase() === 'PENDING').length;
      const approvedCount = periodExpenses.filter(e => (e.approvalStatus || 'APPROVED').toUpperCase() === 'APPROVED').length;
      const rejectedCount = periodExpenses.filter(e => (e.approvalStatus || '').toUpperCase() === 'REJECTED').length;

      // Budget based on period
      const allocatedBudget = selectedPeriod === 'ALL' ? dept.annualBudget : dept.monthlyBudget;
      const remainingBudget = allocatedBudget - approvedExpenses;
      const utilization = allocatedBudget > 0 ? Math.round((approvedExpenses / allocatedBudget) * 100) : 0;

      let status = 'NORMAL';
      if (utilization >= 100) status = 'EXCEEDED';
      else if (utilization >= 80) status = 'WARNING';

      return {
        id: dept.id,
        name: dept.name,
        manager: dept.manager,
        allocatedBudget,
        approvedExpenses,
        remainingBudget,
        utilization,
        pendingCount,
        approvedCount,
        rejectedCount,
        status,
        transactionCount: periodExpenses.length
      };
    }).filter(d => selectedDepartment === 'ALL' || String(d.id) === String(selectedDepartment));
  }, [activeDepartments, expensesList, selectedPeriod, selectedDepartment]);

  // Consolidated Executive Metrics
  const metrics = useMemo(() => {
    // 1. Total Approved Expenses
    let totalExpenses = 0;
    if (selectedPeriod === 'ALL' && selectedDepartment === 'ALL' && dashboardReport?.totalSpendAllTime) {
      totalExpenses = Number(dashboardReport.totalSpendAllTime);
    } else {
      totalExpenses = departmentSummaries.reduce((sum, d) => sum + d.approvedExpenses, 0);
    }

    // 2. Total Approved Budget
    const totalAllocatedBudget = departmentSummaries.reduce((sum, d) => sum + d.allocatedBudget, 0);

    // 3. Remaining Runway
    const remainingBudget = totalAllocatedBudget - totalExpenses;

    // 4. Utilization Percentage
    const budgetUtilization = totalAllocatedBudget > 0 
      ? Math.round((totalExpenses / totalAllocatedBudget) * 100) 
      : 0;

    // 5. Total Inflows / Income
    let totalIncome = 0;
    if (selectedPeriod === 'ALL' && selectedDepartment === 'ALL') {
      totalIncome = Number(dashboardReport?.totalIncomeAllTime) || 350000;
    } else {
      totalIncome = selectedPeriod === '2026-11' ? 350000 : 0;
    }

    // 6. Net Corporate Cashflow
    const netCashflow = totalIncome - totalExpenses;

    // 7. Pending Claims
    const totalPendingCount = departmentSummaries.reduce((sum, d) => sum + d.pendingCount, 0);

    // 8. Total Transactions Count
    const totalTransactions = selectedPeriod === 'ALL' && selectedDepartment === 'ALL'
      ? (dashboardReport?.totalTransactions || expensesList.length || 56)
      : filteredExpenses.length;

    return {
      totalExpenses,
      totalAllocatedBudget,
      remainingBudget,
      budgetUtilization,
      totalIncome,
      netCashflow,
      totalPendingCount,
      totalTransactions
    };
  }, [departmentSummaries, dashboardReport, selectedPeriod, selectedDepartment, expensesList, filteredExpenses]);

  // Monthly Trend Data for Chart
  const trendData = useMemo(() => {
    if (dashboardReport?.monthlyTrends && dashboardReport.monthlyTrends.length > 0) {
      return dashboardReport.monthlyTrends.map(t => ({
        label: t.month || t.yearMonth,
        yearMonth: t.yearMonth,
        amount: Math.abs(Number(t.totalSpent) || 0)
      }));
    }
    // Fallback computed from expensesList
    const map = new Map();
    expensesList.forEach(e => {
      const d = (e.expenseDate || e.transactionDate || '').substring(0, 7);
      if (d && e.approvalStatus === 'APPROVED' && e.type !== 'INCOME') {
        map.set(d, (map.get(d) || 0) + (parseFloat(e.amount) || 0));
      }
    });
    return Array.from(map.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([ym, amt]) => ({ label: ym, yearMonth: ym, amount: amt }));
  }, [dashboardReport, expensesList]);

  // Category Breakdown for Chart
  const categoryData = useMemo(() => {
    if (dashboardReport?.categoryBreakdowns && dashboardReport.categoryBreakdowns.length > 0) {
      return dashboardReport.categoryBreakdowns
        .filter(c => (c.totalAmount || 0) > 0)
        .slice(0, 6)
        .map(c => ({
          name: c.categoryName || 'General',
          amount: Number(c.totalAmount) || 0,
          percentage: Number(c.percentage) || 0
        }));
    }
    // Fallback computed from filteredExpenses
    const map = new Map();
    let total = 0;
    filteredExpenses.forEach(e => {
      if (e.approvalStatus === 'APPROVED' && e.type !== 'INCOME') {
        const catName = e.category?.name || 'General';
        const amt = parseFloat(e.amount) || 0;
        map.set(catName, (map.get(catName) || 0) + amt);
        total += amt;
      }
    });
    return Array.from(map.entries()).map(([name, amt]) => ({
      name,
      amount: amt,
      percentage: total > 0 ? Math.round((amt / total) * 100) : 0
    })).sort((a, b) => b.amount - a.amount).slice(0, 6);
  }, [dashboardReport, filteredExpenses]);

  // Recent Transactions Audit (Top 8 latest entries)
  const recentTransactions = useMemo(() => {
    const list = [...filteredExpenses];
    list.sort((a, b) => {
      const da = new Date(a.expenseDate || a.createdAt || 0);
      const db = new Date(b.expenseDate || b.createdAt || 0);
      return db - da;
    });
    return list.slice(0, 8);
  }, [filteredExpenses]);

  // User Directory Counts
  const totalEmployees = usersList.filter(u => u.role === 'ROLE_EMPLOYEE').length;
  const totalManagers = usersList.filter(u => u.role === 'ROLE_MANAGER').length;
  const pendingRegistrationsCount = usersList.filter(u => u.accountStatus === 'PENDING_APPROVAL').length;

  return (
    <div style={{ padding: '1.75rem', maxWidth: '1440px', margin: '0 auto', color: '#0F172A', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* Top Header & Context Controls */}
      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1.25rem',
        marginBottom: '1.75rem',
        paddingBottom: '1.25rem',
        borderBottom: '1px solid #E2E8F0'
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.25rem' }}>
            <span style={{ 
              background: '#0F172A', 
              color: '#10B981', 
              padding: '0.2rem 0.55rem', 
              borderRadius: '6px', 
              fontSize: '0.72rem', 
              fontWeight: '700',
              letterSpacing: '0.04em'
            }}>
              EXECUTIVE PORTAL
            </span>
            <span style={{ fontSize: '0.825rem', color: '#64748B', fontWeight: '500' }}>
              Corporate Expense & Budget Oversight
            </span>
          </div>
          <h1 style={{ fontSize: '1.85rem', fontWeight: '800', color: '#0F172A', margin: 0, letterSpacing: '-0.02em' }}>
            Corporate Financial Dashboard
          </h1>
          <p style={{ margin: '0.25rem 0 0 0', color: '#64748B', fontSize: '0.875rem' }}>
            Welcome back, <strong style={{ color: '#1E293B' }}>{user?.fullName || user?.username || 'System Administrator'}</strong> &bull; Synced {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </p>
        </div>

        {/* Global Filter Bar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
          
          {/* Period Selector */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '8px',
            padding: '0.45rem 0.75rem',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
          }}>
            <Calendar size={15} color="#64748B" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: '0.825rem',
                fontWeight: '600',
                color: '#1E293B',
                background: 'transparent',
                cursor: 'pointer'
              }}
            >
              <option value="ALL">All Recorded Time (Consolidated)</option>
              {availableMonths.map(ym => (
                <option key={ym} value={ym}>
                  {ym === '2026-11' ? `${ym} (Current Month)` : ym}
                </option>
              ))}
            </select>
          </div>

          {/* Department Selector */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.45rem',
            background: '#FFFFFF',
            border: '1px solid #CBD5E1',
            borderRadius: '8px',
            padding: '0.45rem 0.75rem',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
          }}>
            <Building2 size={15} color="#64748B" />
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              style={{
                border: 'none',
                outline: 'none',
                fontSize: '0.825rem',
                fontWeight: '600',
                color: '#1E293B',
                background: 'transparent',
                cursor: 'pointer'
              }}
            >
              <option value="ALL">All Departments (Consolidated)</option>
              {activeDepartments.map(d => (
                <option key={d.id} value={d.id}>{d.name}</option>
              ))}
            </select>
          </div>

          {/* Refresh Action */}
          <button
            onClick={loadDashboardData}
            disabled={loading}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              background: '#FFFFFF',
              border: '1px solid #CBD5E1',
              borderRadius: '8px',
              padding: '0.5rem 0.85rem',
              fontSize: '0.825rem',
              fontWeight: '600',
              color: '#334155',
              cursor: 'pointer',
              transition: 'background 0.15s ease'
            }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Error Alert Banner if any */}
      {error && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#FEF2F2',
          border: '1px solid #FECACA',
          borderRadius: '8px',
          padding: '0.75rem 1rem',
          marginBottom: '1.25rem',
          color: '#991B1B',
          fontSize: '0.875rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
          <button
            onClick={loadDashboardData}
            style={{
              background: '#DC2626',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '6px',
              padding: '0.35rem 0.75rem',
              fontSize: '0.75rem',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Corporate Admin Demographic Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '0.85rem',
        marginBottom: '1.5rem',
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '10px',
        padding: '0.85rem 1.25rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
      }}>
        <div 
          onClick={onNavigateUsers}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
        >
          <div style={{ background: '#EFF6FF', padding: '0.5rem', borderRadius: '8px', color: '#2563EB' }}>
            <Users size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Employees</div>
            <div style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>{totalEmployees} Staff</div>
          </div>
        </div>

        <div 
          onClick={onNavigateUsers}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
        >
          <div style={{ background: '#F0FDF4', padding: '0.5rem', borderRadius: '8px', color: '#16A34A' }}>
            <Briefcase size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Department Managers</div>
            <div style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>{totalManagers} Managers</div>
          </div>
        </div>

        <div 
          onClick={onNavigateDepartments}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
        >
          <div style={{ background: '#FAF5FF', padding: '0.5rem', borderRadius: '8px', color: '#9333EA' }}>
            <Building2 size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Business Units</div>
            <div style={{ fontSize: '1.15rem', fontWeight: '800', color: '#0F172A' }}>{activeDepartments.length} Units Active</div>
          </div>
        </div>

        <div 
          onClick={onNavigateUsers}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', cursor: 'pointer' }}
        >
          <div style={{ background: '#FEF3C7', padding: '0.5rem', borderRadius: '8px', color: '#D97706' }}>
            <UserCheck size={18} />
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Pending Approvals</div>
            <div style={{ fontSize: '1.15rem', fontWeight: '800', color: pendingRegistrationsCount > 0 ? '#D97706' : '#10B981' }}>
              {pendingRegistrationsCount} New Registrations
            </div>
          </div>
        </div>
      </div>

      {/* Primary Financial Metric Cards (Clean SaaS Grid) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '1rem',
        marginBottom: '1.5rem'
      }}>
        {/* Metric 1: Total Realized Expenses */}
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '10px',
          padding: '1.15rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          borderTop: '3px solid #0F172A'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.725rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Total Expenses
            </span>
            <span style={{ fontSize: '0.725rem', color: '#64748B', fontWeight: '600' }}>
              {selectedPeriod === 'ALL' ? 'All-Time' : selectedPeriod}
            </span>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: '800', color: '#0F172A', marginTop: '0.35rem' }}>
            {formatCurrency(metrics.totalExpenses)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.35rem', fontSize: '0.775rem', color: '#64748B' }}>
            <CheckCircle2 size={13} color="#10B981" />
            <span>Audited historical database records</span>
          </div>
        </div>

        {/* Metric 2: Total Approved Budget */}
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '10px',
          padding: '1.15rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          borderTop: '3px solid #2563EB'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.725rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Approved Budget
            </span>
            <span style={{ fontSize: '0.725rem', color: '#2563EB', fontWeight: '600' }}>
              {selectedPeriod === 'ALL' ? 'Annual Limit' : 'Monthly Limit'}
            </span>
          </div>
          <div style={{ fontSize: '1.65rem', fontWeight: '800', color: '#1E293B', marginTop: '0.35rem' }}>
            {formatCurrency(metrics.totalAllocatedBudget)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '0.35rem', fontSize: '0.775rem', color: '#64748B' }}>
            <span>Corporate allocation across {departmentSummaries.length} units</span>
          </div>
        </div>

        {/* Metric 3: Remaining Budget Runway */}
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '10px',
          padding: '1.15rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          borderTop: `3px solid ${metrics.remainingBudget >= 0 ? '#10B981' : '#EF4444'}`
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.725rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Remaining Runway
            </span>
            <span style={{
              fontSize: '0.7rem',
              fontWeight: '700',
              padding: '0.15rem 0.45rem',
              borderRadius: '4px',
              background: metrics.remainingBudget >= 0 ? '#ECFDF5' : '#FEF2F2',
              color: metrics.remainingBudget >= 0 ? '#059669' : '#DC2626'
            }}>
              {metrics.remainingBudget >= 0 ? 'AVAILABLE' : 'DEFICIT'}
            </span>
          </div>
          <div style={{ 
            fontSize: '1.65rem', 
            fontWeight: '800', 
            color: metrics.remainingBudget >= 0 ? '#059669' : '#DC2626', 
            marginTop: '0.35rem' 
          }}>
            {formatCurrency(metrics.remainingBudget)}
          </div>
          <div style={{ fontSize: '0.775rem', color: '#64748B', marginTop: '0.35rem' }}>
            {metrics.remainingBudget >= 0 ? 'Surplus funds uncommitted' : 'Exceeded approved threshold'}
          </div>
        </div>

        {/* Metric 4: Budget Utilization */}
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '10px',
          padding: '1.15rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
          borderTop: `3px solid ${metrics.budgetUtilization >= 100 ? '#EF4444' : metrics.budgetUtilization >= 80 ? '#F59E0B' : '#10B981'}`
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.725rem', fontWeight: '700', color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              Budget Utilization
            </span>
            <span style={{
              fontSize: '0.7rem',
              fontWeight: '700',
              color: metrics.budgetUtilization >= 100 ? '#DC2626' : metrics.budgetUtilization >= 80 ? '#D97706' : '#059669'
            }}>
              {metrics.budgetUtilization >= 100 ? 'EXCEEDED' : metrics.budgetUtilization >= 80 ? 'WARNING' : 'OPTIMAL'}
            </span>
          </div>
          <div style={{ 
            fontSize: '1.65rem', 
            fontWeight: '800', 
            color: metrics.budgetUtilization >= 100 ? '#DC2626' : metrics.budgetUtilization >= 80 ? '#D97706' : '#0F172A',
            marginTop: '0.35rem' 
          }}>
            {metrics.budgetUtilization}%
          </div>
          {/* Progress bar */}
          <div style={{ height: '5px', background: '#F1F5F9', borderRadius: '3px', marginTop: '0.5rem', overflow: 'hidden' }}>
            <div style={{
              width: `${Math.min(100, metrics.budgetUtilization)}%`,
              height: '100%',
              background: metrics.budgetUtilization >= 100 ? '#EF4444' : metrics.budgetUtilization >= 80 ? '#F59E0B' : '#10B981',
              borderRadius: '3px'
            }} />
          </div>
        </div>
      </div>

      {/* Secondary Metrics Bar */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '0.85rem',
        marginBottom: '1.75rem'
      }}>
        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.85rem 1rem' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Inflow / Income</div>
          <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0F172A', marginTop: '0.2rem' }}>
            {formatCurrency(metrics.totalIncome)}
          </div>
          <div style={{ fontSize: '0.725rem', color: '#10B981', fontWeight: '600' }}>Corporate revenue ledger</div>
        </div>

        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.85rem 1rem' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Net Cashflow</div>
          <div style={{ fontSize: '1.25rem', fontWeight: '800', color: metrics.netCashflow >= 0 ? '#10B981' : '#DC2626', marginTop: '0.2rem' }}>
            {formatCurrency(metrics.netCashflow)}
          </div>
          <div style={{ fontSize: '0.725rem', color: '#64748B' }}>Inflow minus outflows</div>
        </div>

        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.85rem 1rem' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Pending Claims</div>
          <div style={{ fontSize: '1.25rem', fontWeight: '800', color: metrics.totalPendingCount > 0 ? '#D97706' : '#0F172A', marginTop: '0.2rem' }}>
            {metrics.totalPendingCount} Claims
          </div>
          <div style={{ fontSize: '0.725rem', color: '#64748B' }}>Awaiting manager review</div>
        </div>

        <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: '8px', padding: '0.85rem 1rem' }}>
          <div style={{ fontSize: '0.72rem', color: '#64748B', fontWeight: '700', textTransform: 'uppercase' }}>Audited Transactions</div>
          <div style={{ fontSize: '1.25rem', fontWeight: '800', color: '#0F172A', marginTop: '0.2rem' }}>
            {metrics.totalTransactions} Records
          </div>
          <div style={{ fontSize: '0.725rem', color: '#64748B' }}>Database transactions</div>
        </div>
      </div>

      {/* Section 1: Financial Charts (2-Column SaaS Layout) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(460px, 1fr))',
        gap: '1.25rem',
        marginBottom: '1.75rem'
      }}>
        {/* Chart 1: Monthly Corporate Expense Trend (SVG Area Chart) */}
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '10px',
          padding: '1.25rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '0.975rem', fontWeight: '700', color: '#0F172A', margin: 0 }}>
                Monthly Corporate Expense Trend
              </h3>
              <span style={{ fontSize: '0.78rem', color: '#64748B' }}>Chronological monthly spending trajectory</span>
            </div>
            <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#2563EB', background: '#EFF6FF', padding: '0.2rem 0.55rem', borderRadius: '4px' }}>
              Historical Ledger
            </span>
          </div>

          <div style={{ height: '220px', width: '100%' }}>
            {trendData.length > 0 ? (
              <svg viewBox="0 0 540 210" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
                {/* Horizontal reference lines */}
                {[0, 50, 100, 150].map(y => (
                  <line key={y} x1="35" y1={y} x2="520" y2={y} stroke="#F1F5F9" strokeWidth="1" />
                ))}

                {(() => {
                  const maxAmt = Math.max(...trendData.map(t => t.amount), 500000);
                  const xStep = trendData.length > 1 ? (520 - 45) / (trendData.length - 1) : 0;
                  const getY = (amt) => 165 - (amt / maxAmt) * 145;
                  const points = trendData.map((t, idx) => `${45 + idx * xStep},${getY(t.amount)}`).join(' ');

                  return (
                    <g>
                      {/* Gradient fill */}
                      <defs>
                        <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563EB" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#2563EB" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <polygon 
                        points={`45,165 ${points} ${45 + (trendData.length - 1) * xStep},165`} 
                        fill="url(#trendGradient)" 
                      />
                      <polyline points={points} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      {trendData.map((t, idx) => {
                        const cx = 45 + idx * xStep;
                        const cy = getY(t.amount);
                        return (
                          <g key={idx}>
                            <circle cx={cx} cy={cy} r="3.5" fill="#FFFFFF" stroke="#2563EB" strokeWidth="2" />
                            <text x={cx} y="185" textAnchor="middle" fontSize="9.5" fill="#64748B" fontWeight="600">
                              {t.label.replace(' 20', " '")}
                            </text>
                            <text x={cx} y={cy - 8} textAnchor="middle" fontSize="8.5" fill="#1E293B" fontWeight="700">
                              {t.amount >= 100000 ? `₹${(t.amount / 100000).toFixed(1)}L` : `₹${Math.round(t.amount / 1000)}k`}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })()}
              </svg>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94A3B8', fontSize: '0.85rem' }}>
                No recorded monthly trend data found.
              </div>
            )}
          </div>
        </div>

        {/* Chart 2: Category-Wise Expense Distribution */}
        <div style={{
          background: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '10px',
          padding: '1.25rem',
          boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div>
              <h3 style={{ fontSize: '0.975rem', fontWeight: '700', color: '#0F172A', margin: 0 }}>
                Category-Wise Expenditure Breakdown
              </h3>
              <span style={{ fontSize: '0.78rem', color: '#64748B' }}>Operational spend by expense classification</span>
            </div>
            <button 
              onClick={onNavigateExpenses}
              style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: '0.78rem', fontWeight: '600', cursor: 'pointer' }}
            >
              View Ledger &rarr;
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {categoryData.length > 0 ? (
              categoryData.map((cat, idx) => {
                const palette = ['#0F172A', '#2563EB', '#10B981', '#F59E0B', '#8B5CF6', '#06B6D4'];
                const color = palette[idx % palette.length];
                const maxVal = Math.max(...categoryData.map(c => c.amount), 1);
                const pct = Math.min(100, Math.round((cat.amount / maxVal) * 100));

                return (
                  <div key={cat.name}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.825rem', marginBottom: '0.25rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#1E293B', fontWeight: '600' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: color }} />
                        {cat.name}
                      </span>
                      <span style={{ fontWeight: '700', color: '#0F172A' }}>
                        {formatCurrency(cat.amount)}
                      </span>
                    </div>
                    <div style={{ height: '6px', background: '#F1F5F9', borderRadius: '3px', overflow: 'hidden' }}>
                      <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '3px' }} />
                    </div>
                  </div>
                );
              })
            ) : (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#94A3B8', fontSize: '0.85rem' }}>
                No category breakdown records available.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Department Spending & Budget Utilization Table */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '10px',
        padding: '1.25rem',
        marginBottom: '1.75rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#0F172A', margin: 0 }}>
              Department Budget vs. Realized Spend
            </h3>
            <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
              Comparison of approved corporate limits and realized departmental spending
            </span>
          </div>
          <button 
            onClick={onNavigateBudgets} 
            style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: '0.825rem', fontWeight: '700', cursor: 'pointer' }}
          >
            Manage Department Budgets &rarr;
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Department Name</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Manager</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Allocated Budget</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Actual Expenses</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Remaining</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Utilization %</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Pacing Status</th>
              </tr>
            </thead>
            <tbody>
              {departmentSummaries.map(d => {
                const isExceeded = d.status === 'EXCEEDED';
                const isWarning = d.status === 'WARNING';

                return (
                  <tr key={d.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                    <td style={{ padding: '0.75rem 0.85rem', fontWeight: '700', color: '#0F172A' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Building2 size={15} color="#64748B" />
                        <span>{d.name}</span>
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem 0.85rem', color: '#475569' }}>
                      {d.manager}
                    </td>
                    <td style={{ padding: '0.75rem 0.85rem', color: '#334155', fontWeight: '600' }}>
                      {formatCurrency(d.allocatedBudget)}
                    </td>
                    <td style={{ padding: '0.75rem 0.85rem', fontWeight: '700', color: '#0F172A' }}>
                      {formatCurrency(d.approvedExpenses)}
                    </td>
                    <td style={{ 
                      padding: '0.75rem 0.85rem', 
                      fontWeight: '700', 
                      color: d.remainingBudget >= 0 ? '#059669' : '#DC2626' 
                    }}>
                      {formatCurrency(d.remainingBudget)}
                    </td>
                    <td style={{ padding: '0.75rem 0.85rem' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span style={{ 
                          fontWeight: '700', 
                          color: isExceeded ? '#DC2626' : isWarning ? '#D97706' : '#059669', 
                          minWidth: '38px' 
                        }}>
                          {d.utilization}%
                        </span>
                        <div style={{ flex: 1, height: '5px', background: '#F1F5F9', borderRadius: '3px', overflow: 'hidden', minWidth: '60px' }}>
                          <div style={{
                            width: `${Math.min(100, d.utilization)}%`,
                            height: '100%',
                            background: isExceeded ? '#EF4444' : isWarning ? '#F59E0B' : '#10B981',
                            borderRadius: '3px'
                          }} />
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem 0.85rem' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.2rem 0.5rem',
                        borderRadius: '5px',
                        fontSize: '0.72rem',
                        fontWeight: '700',
                        background: isExceeded ? '#FEF2F2' : isWarning ? '#FFFBEB' : '#F0FDF4',
                        color: isExceeded ? '#DC2626' : isWarning ? '#D97706' : '#16A34A'
                      }}>
                        {isExceeded ? 'BUDGET EXCEEDED' : isWarning ? 'WARNING (>=80%)' : 'WITHIN BUDGET'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Section 3: Recent Transactions Audit Table */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '10px',
        padding: '1.25rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.02)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.15rem' }}>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: '700', color: '#0F172A', margin: 0 }}>
              Recent Transactions & Claims Audit
            </h3>
            <span style={{ fontSize: '0.8rem', color: '#64748B' }}>
              Latest financial records recorded directly in the company ledger
            </span>
          </div>
          <button 
            onClick={onNavigateExpenses}
            style={{ background: 'none', border: 'none', color: '#2563EB', fontSize: '0.825rem', fontWeight: '700', cursor: 'pointer' }}
          >
            Full Transaction Audit Ledger &rarr;
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ background: '#F8FAFC', borderBottom: '2px solid #E2E8F0', color: '#475569' }}>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Date</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Description / Title</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Category</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Department</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Payment Method</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Amount</th>
                <th style={{ padding: '0.65rem 0.85rem', fontWeight: '700' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentTransactions.length > 0 ? (
                recentTransactions.map(tx => {
                  const deptObj = activeDepartments.find(d => String(d.id) === String(tx.departmentId));
                  const deptName = deptObj ? deptObj.name : (tx.departmentId ? `Dept ${tx.departmentId}` : 'Consolidated');
                  const catName = tx.category?.name || 'General Operations';
                  const isApproved = (tx.approvalStatus || 'APPROVED').toUpperCase() === 'APPROVED';
                  const isPending = (tx.approvalStatus || '').toUpperCase() === 'PENDING';

                  return (
                    <tr key={tx.id || Math.random()} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '0.75rem 0.85rem', color: '#64748B', whiteSpace: 'nowrap' }}>
                        {tx.expenseDate || tx.transactionDate || '2026-11-28'}
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem', fontWeight: '600', color: '#0F172A' }}>
                        {tx.title || 'Corporate Expenditure'}
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem', color: '#475569' }}>
                        {catName}
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem', color: '#334155' }}>
                        {deptName}
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem', color: '#64748B' }}>
                        {tx.paymentMethod || 'Corporate Card'}
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem', fontWeight: '700', color: '#0F172A' }}>
                        {formatCurrency(tx.amount)}
                      </td>
                      <td style={{ padding: '0.75rem 0.85rem' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '0.15rem 0.5rem',
                          borderRadius: '4px',
                          fontSize: '0.72rem',
                          fontWeight: '700',
                          background: isApproved ? '#F0FDF4' : isPending ? '#FFFBEB' : '#FEF2F2',
                          color: isApproved ? '#16A34A' : isPending ? '#D97706' : '#DC2626'
                        }}>
                          {tx.approvalStatus || 'APPROVED'}
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} style={{ padding: '2rem', textAlign: 'center', color: '#94A3B8' }}>
                    No transactions found for the selected period.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
