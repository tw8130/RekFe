// App.jsx
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import Dashboard from './pages/Dashboard';
import SupervisorDashboard from './pages/SupervisorDashboard';
import CustomerPage from './pages/CustomerPage';
import OfficersPage from './pages/OfficersPage';
import ReportsPage from './pages/ReportsPage';
import CustomerDetails from './pages/CustomerDetails';
import PaymentPage from './pages/PaymentPage';
import TransactionsPage from './pages/TransactionsPage';
import Sidebar from './components/layout/Sidebar';
import Navbar from './components/layout/Navbar';
import LayoutWrapper from './LayoutWrapper';
import Promises from './pages/Promises';
import authService from './services/auth.service';
import './App.css';

// Auth Checker Component
const AuthChecker = ({ children }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      if (location.pathname !== '/login') {
        if (!authService.isAuthenticated()) {
          console.log('Not authenticated, redirecting to login');
          authService.logout();
          navigate('/login', { replace: true });
        } else {
          console.log('Authenticated, proceeding to:', location.pathname);
        }
      }
      setIsChecking(false);
    };

    checkAuth();
  }, [location.pathname, navigate]);

  if (isChecking) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Checking authentication...</p>
      </div>
    );
  }

  return children;
};

// Main Layout component used by ALL protected pages
const MainLayoutComponent = ({ children }) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchValue, setSearchValue] = useState('');

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  const handleSearch = (value) => {
    setSearchValue(value);
  };

  const childrenWithProps = React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        onSearch: handleSearch,
        searchValue: searchValue
      });
    }
    return child;
  });

  return (
    <div className="app-container">
      <Sidebar sidebarCollapsed={sidebarCollapsed} />
      <div className={`main-content-wrapper ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <Navbar
          onMenuToggle={toggleSidebar}
          sidebarCollapsed={sidebarCollapsed}
          onSearch={handleSearch}
          searchValue={searchValue}
        />
        <main className="main-content">
          <LayoutWrapper>
            {childrenWithProps}
          </LayoutWrapper>
        </main>
      </div>
    </div>
  );
};

// Protected Route component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const isAuthenticated = authService.isAuthenticated();
  const userRole = authService.getUserRole();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check role restrictions if specified
  if (allowedRoles.length > 0 && !allowedRoles.includes(userRole)) {
    // Redirect to appropriate dashboard based on role
    if (userRole === 'supervisor' || userRole === 'admin') {
      return <Navigate to="/supervisor" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <MainLayoutComponent>{children}</MainLayoutComponent>;
};

// Helper function to get default route based on user role
const getDefaultRoute = () => {
  if (authService.isAuthenticated()) {
    const userRole = authService.getUserRole();
    if (userRole === 'admin' || userRole === 'supervisor') {
      return "/supervisor";
    }
    return "/dashboard";
  }
  return "/login";
};

function App() {
  return (
    <Router>
      <AuthChecker>
        <Routes>
          {/* Login route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Supervisor Dashboard - for supervisors and admins */}
          <Route
            path="/supervisor"
            element={
              <ProtectedRoute allowedRoles={['supervisor', 'admin']}>
                <SupervisorDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/officers"
            element={
              <ProtectedRoute allowedRoles={['admin', 'supervisor']}>
                <OfficersPage />
              </ProtectedRoute>
            }
          />

          {/* Officer Dashboard - for officers only */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['officer']}>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Shared routes - accessible by all authenticated users */}
          <Route
            path="/customers"
            element={
              <ProtectedRoute>
                <CustomerPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customers/:id"
            element={
              <ProtectedRoute>
                <CustomerDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payments"
            element={
              <ProtectedRoute>
                <PaymentPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/transactions"
            element={
              <ProtectedRoute>
                <TransactionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/promises"
            element={
              <ProtectedRoute>
                <Promises />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <ReportsPage />
              </ProtectedRoute>
            }
          />

          {/* Profile and Settings */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <div className="p-6">
                  <h1 className="text-xl font-bold text-ncb-heading">Profile</h1>
                  <p className="text-sm text-ncb-text mt-2">Profile page coming soon...</p>
                </div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <div className="p-6">
                  <h1 className="text-xl font-bold text-ncb-heading">Settings</h1>
                  <p className="text-sm text-ncb-text mt-2">Settings page coming soon...</p>
                </div>
              </ProtectedRoute>
            }
          />

          {/* Default route - Smart redirect based on role */}
          <Route
            path="/"
            element={
              <Navigate to={getDefaultRoute()} replace />
            }
          />

          {/* Catch-all route */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthChecker>
    </Router>
  );
}

export default App;