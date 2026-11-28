import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { clearAuthData } from './utils/tokenUtils';

import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ManagerRegister } from './pages/ManagerRegister';
import { EmployeeRegister } from './pages/EmployeeRegister';
import { CreatePassword } from './pages/CreatePassword';
import { AdminUserApprovals } from './pages/AdminUserApprovals';
import { AdminUserManagement } from './pages/AdminUserManagement';
import { ManagerDashboard } from './pages/ManagerDashboard';
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { ForgotPassword } from './pages/ForgotPassword';
import { ResetPassword } from './pages/ResetPassword';
import { Dashboard } from './pages/Dashboard';
import { Transactions } from './pages/Transactions';
import { Income } from './pages/Income';
import { Expenses } from './pages/Expenses';
import { AddExpense } from './pages/AddExpense';
import { Categories } from './pages/Categories';
import { Analytics } from './pages/Analytics';
import { Reports } from './pages/Reports';
import { Profile } from './pages/Profile';
import { Goals } from './pages/Goals';
import { BudgetForecasting } from './pages/BudgetForecasting';
import { Departments } from './pages/Departments';
import { Budgets } from './pages/Budgets';
import { NotFound } from './pages/NotFound';
import { LandingPage } from './pages/LandingPage';

const pagePaths = {
  dashboard: '/dashboard',
  'manager-dashboard': '/manager/dashboard',
  'employee-dashboard': '/employee/dashboard',
  forecasting: '/forecasting',
  departments: '/departments',
  budgets: '/budgets',
  'admin-approvals': '/admin/approvals',
  'admin-users': '/admin/users',
  transactions: '/transactions',
  income: '/income',
  expenses: '/expenses',
  'add-expense': '/expenses/new',
  categories: '/categories',
  analytics: '/analytics',
  reports: '/reports',
  goals: '/goals',
  settings: '/settings',
  profile: '/profile'
};

const pathPages = Object.entries(pagePaths).reduce((pages, [page, path]) => {
  pages[path] = page;
  return pages;
}, { '/': 'dashboard' });

const getPageFromLocation = () => pathPages[window.location.pathname] || 'not-found';

const getInitialAuthView = () => {
  const path = window.location.pathname;
  if (path === '/') return 'landing';
  if (path === '/reset-password') return 'reset-password';
  if (path === '/forgot-password') return 'forgot-password';
  if (path === '/create-password') return 'create-password';
  if (path === '/register/manager') return 'register-manager';
  if (path === '/register/employee') return 'register-employee';
  if (path === '/register') return 'register-employee';
  return 'login';
};

function MainLayout() {
  const { isAuthenticated, user } = useAuth();
  const [activePage, setActivePage] = useState(getPageFromLocation);
  const [authView, setAuthView] = useState(getInitialAuthView);
  const [expenseFilters, setExpenseFilters] = useState({ categoryId: '', startDate: '', endDate: '' });

  useEffect(() => {
    const handlePopState = () => {
      setActivePage(getPageFromLocation());
      setAuthView(getInitialAuthView());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = (page, filterParams = null) => {
    const nextPath = pagePaths[page] || '/dashboard';
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    if (filterParams && page === 'expenses') {
      setExpenseFilters(filterParams);
    }
    setActivePage(page);
  };

  const navigateToAuth = (view) => {
    const targetPath = view === 'reset-password' ? '/reset-password' :
                       view === 'forgot-password' ? '/forgot-password' :
                       view === 'create-password' ? '/create-password' :
                       view === 'register-manager' ? '/register/manager' :
                       view === 'register-employee' ? '/register/employee' : '/login';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setAuthView(view);
  };

  // Dedicated handling for password setup and password reset URLs (works even if another account is logged in)
  if (window.location.pathname === '/create-password' || window.location.pathname.startsWith('/create-password') || authView === 'create-password') {
    return (
      <CreatePassword
        onNavigateLogin={() => {
          clearAuthData();
          window.location.href = '/login';
        }}
      />
    );
  }

  if (window.location.pathname === '/reset-password' || authView === 'reset-password') {
    return (
      <ResetPassword
        onNavigateLogin={() => {
          clearAuthData();
          window.location.href = '/login';
        }}
        onNavigateForgotPassword={() => navigateToAuth('forgot-password')}
      />
    );
  }

  if (!isAuthenticated) {
    if (authView === 'landing' && window.location.pathname === '/') {
      return (
        <LandingPage
          onNavigateLogin={() => navigateToAuth('login')}
          onNavigateRegister={() => navigateToAuth('register-employee')}
          onNavigateManagerRegister={() => navigateToAuth('register-manager')}
          onNavigateEmployeeRegister={() => navigateToAuth('register-employee')}
        />
      );
    }
    if (authView === 'register-manager' || window.location.pathname === '/register/manager') {
      return (
        <ManagerRegister
          onNavigateLogin={() => navigateToAuth('login')}
          onNavigateEmployeeRegister={() => navigateToAuth('register-employee')}
        />
      );
    }
    if (authView === 'register-employee' || window.location.pathname === '/register/employee') {
      return (
        <EmployeeRegister
          onNavigateLogin={() => navigateToAuth('login')}
          onNavigateManagerRegister={() => navigateToAuth('register-manager')}
        />
      );
    }
    if (authView === 'reset-password' || window.location.pathname === '/reset-password') {
      return (
        <ResetPassword
          onNavigateLogin={() => navigateToAuth('login')}
          onNavigateForgotPassword={() => navigateToAuth('forgot-password')}
        />
      );
    }
    if (authView === 'forgot-password' || window.location.pathname === '/forgot-password') {
      return (
        <ForgotPassword
          onNavigateLogin={() => navigateToAuth('login')}
        />
      );
    }

    return (
      <Login
        onNavigateManagerRegister={() => navigateToAuth('register-manager')}
        onNavigateEmployeeRegister={() => navigateToAuth('register-employee')}
        onNavigateForgotPassword={() => navigateToAuth('forgot-password')}
        onSuccess={(loggedUser) => {
          if (loggedUser && loggedUser.role === 'ROLE_EMPLOYEE') {
            navigate('employee-dashboard');
          } else if (loggedUser && loggedUser.role === 'ROLE_MANAGER') {
            navigate('manager-dashboard');
          } else {
            navigate('dashboard');
          }
        }}
      />
    );
  }

  const renderContent = () => {
    switch (activePage) {
      case 'dashboard':
        if (user?.role === 'ROLE_EMPLOYEE') {
          return <EmployeeDashboard onNavigateProfile={() => navigate('profile')} />;
        }
        if (user?.role === 'ROLE_MANAGER') {
          return (
            <ManagerDashboard
              onNavigateReports={() => navigate('reports')}
              onNavigateBudgets={() => navigate('budgets')}
            />
          );
        }
        return (
          <Dashboard
            onNavigateExpenses={() => navigate('expenses')}
            onNavigateAddExpense={() => navigate('add-expense')}
            onNavigateForecasting={() => navigate('forecasting')}
            onNavigateBudgets={() => navigate('budgets')}
            onNavigateDepartments={() => navigate('departments')}
            onNavigateUsers={() => navigate('admin-users')}
          />
        );
      case 'manager-dashboard':
        return (
          <ManagerDashboard
            onNavigateReports={() => navigate('reports')}
            onNavigateBudgets={() => navigate('budgets')}
          />
        );
      case 'employee-dashboard':
        return <EmployeeDashboard onNavigateProfile={() => navigate('profile')} />;
      case 'forecasting':
        return <BudgetForecasting />;
      case 'departments':
        return <Departments />;
      case 'budgets':
        return <Budgets />;
      case 'admin-approvals':
      case 'admin-users':
        return <AdminUserManagement />;
      case 'transactions':
        return (
          <Transactions
            onNavigateAddExpense={() => navigate('add-expense')}
            onNavigateIncome={() => navigate('income')}
          />
        );
      case 'income':
        if (user?.role !== 'ROLE_ADMIN') {
          return <NotFound message="Access Denied: Income Management is restricted to Corporate Administrators." />;
        }
        return <Income />;
      case 'expenses':
        return (
          <Expenses
            onNavigateAddExpense={() => navigate('add-expense')}
            initialCategory={expenseFilters.categoryId}
            initialStartDate={expenseFilters.startDate}
            initialEndDate={expenseFilters.endDate}
          />
        );
      case 'add-expense':
        return (
          <AddExpense
            onSuccess={() => navigate('expenses')}
            onCancel={() => navigate('expenses')}
          />
        );
      case 'categories':
        return <Categories />;
      case 'analytics':
        return <Analytics onNavigateReports={() => navigate('reports')} />;
      case 'reports':
        return <Reports />;
      case 'goals':
        return <Goals />;
      case 'settings':
      case 'profile':
        return <Profile />;
      default:
        return <NotFound onNavigateDashboard={() => navigate('dashboard')} />;
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F8FAFC' }}>
      <Sidebar activePage={activePage} setActivePage={navigate} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Navbar onNavigateAddExpense={() => navigate('add-expense')} />
        <main style={{ flex: 1, overflowY: 'auto' }}>
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <MainLayout />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
