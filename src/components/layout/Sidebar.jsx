// src/components/layout/Sidebar.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home as HomeIcon,
  People as PeopleIcon,
  AccountCircle as AccountCircleIcon,
  BarChart as BarChartIcon,
  CompareArrows as CompareArrowsIcon,
  History as HistoryIcon,
  SupervisedUserCircle as SupervisorIcon,
  Dashboard as DashboardIcon
} from '@mui/icons-material';
import authService from '../../services/auth.service';
import ncbaLogo from '../../assets/images/logoIcon.png';

const Sidebar = ({ collapsed }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [userRole, setUserRole] = useState(null);
  const [isSupervisor, setIsSupervisor] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      const role = user.role?.toLowerCase() || 'officer';
      setUserRole(role);
      setIsSupervisor(role === 'supervisor');
      setIsAdmin(role === 'admin');
    }
  }, []);

  // Regular officer menu items
  const regularMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <DashboardIcon fontSize="small" />, path: '/dashboard' },
    { id: 'customers', label: 'Customers', icon: <PeopleIcon fontSize="small" />, path: '/customers' },
    { id: 'transactions', label: 'Transactions', icon: <CompareArrowsIcon fontSize="small" />, path: '/transactions' },
    { id: 'promises', label: 'Promises', icon: <HistoryIcon fontSize="small" />, path: '/promises' },
    { id: 'reports', label: 'Reports', icon: <BarChartIcon fontSize="small" />, path: '/reports' }
  ];

  // Supervisor menu items
const supervisorMenuItems = [
  { id: 'supervisor-dashboard', label: 'Dashboard', icon: <DashboardIcon fontSize="small" />, path: '/supervisor' },
  { id: 'officers', label: 'Officers', icon: <AccountCircleIcon fontSize="small" />, path: '/officers' },
  { id: 'customers', label: 'Customers', icon: <PeopleIcon fontSize="small" />, path: '/customers' },
  { id: 'transactions', label: 'Transactions', icon: <CompareArrowsIcon fontSize="small" />, path: '/transactions' },
  { id: 'promises', label: 'Promises', icon: <HistoryIcon fontSize="small" />, path: '/promises' },
  { id: 'reports', label: 'Reports', icon: <BarChartIcon fontSize="small" />, path: '/reports' }
];

  // Admin menu items
  const adminMenuItems = [
    { id: 'admin-dashboard', label: 'Dashboard', icon: <DashboardIcon fontSize="small" />, path: '/supervisor' },
    { id: 'customers', label: 'Customers', icon: <PeopleIcon fontSize="small" />, path: '/customers' },
    { id: 'transactions', label: 'Transactions', icon: <CompareArrowsIcon fontSize="small" />, path: '/transactions' },
    { id: 'promises', label: 'Promises', icon: <HistoryIcon fontSize="small" />, path: '/promises' },
    { id: 'reports', label: 'Reports', icon: <BarChartIcon fontSize="small" />, path: '/reports' },
    { id: 'team', label: 'Team Management', icon: <SupervisorIcon fontSize="small" />, path: '/supervisor' }
  ];

  const getMenuItems = () => {
    if (isAdmin) return adminMenuItems;
    if (isSupervisor) return supervisorMenuItems;
    return regularMenuItems;
  };

  const menuItems = getMenuItems();

  const getUserInitial = () => {
    const user = authService.getCurrentUser();
    if (user?.firstName) return user.firstName.charAt(0).toUpperCase();
    if (user?.name) return user.name.charAt(0).toUpperCase();
    if (user?.username) return user.username.charAt(0).toUpperCase();
    if (isSupervisor) return 'S';
    if (isAdmin) return 'A';
    return 'U';
  };

  const getRoleGradient = () => {
    if (isSupervisor) return 'from-ncb-status to-ncb-status-dark';
    if (isAdmin) return 'from-ncb-heading to-ncb-heading-dark';
    return 'from-ncb-blue to-ncb-blue-dark';
  };

  const getActiveClasses = () => {
    if (isSupervisor) return 'bg-ncb-status/10 text-ncb-status';
    if (isAdmin) return 'bg-ncb-heading/10 text-ncb-heading';
    return 'bg-ncb-blue/10 text-ncb-blue';
  };

  const getHoverClasses = () => {
    if (isSupervisor) return 'hover:bg-ncb-status/5';
    if (isAdmin) return 'hover:bg-ncb-heading/5';
    return 'hover:bg-ncb-blue/5';
  };

  const getActiveIconColor = (isActive) => {
    if (!isActive) return 'text-ncb-heading';
    if (isSupervisor) return 'text-ncb-status';
    if (isAdmin) return 'text-ncb-heading';
    return 'text-ncb-blue';
  };

  const isPathActive = (path) => {
    if (path === '/supervisor') {
      return location.pathname === '/supervisor';
    }
    return location.pathname === path;
  };

  return (
    <div className={`fixed left-0 top-0 h-full bg-ncb-white border-r border-ncb-divider transition-all duration-300 z-30 flex flex-col shadow-sm ${collapsed ? 'w-[52px]' : 'w-[200px]'}`}>
      {/* Logo Section */}
      <div className={`flex items-center p-1.5 border-b border-ncb-divider ${collapsed ? 'justify-center' : ''}`}>
        <div className={`flex items-center gap-4 ${collapsed ? 'justify-center' : ''}`}>
          {!collapsed ? (
            <>
              <img 
                src={ncbaLogo} 
                alt="NCBA" 
                className="w-8 h-8 object-contain"
              />
              <div className="flex flex-col">
                <h2 className="text-sm font-bold text-ncb-heading tracking-tight leading-none">
                  Rekava
                </h2>
                <h3 className="text-[11px] font-medium text-ncb-heading/60 tracking-tight leading-none">
                  Collections Portal
                </h3>
              </div>
            </>
          ) : (
            <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${getRoleGradient()} flex items-center justify-center text-white font-bold text-xs`}>
              {getUserInitial()}
            </div>
          )}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 overflow-y-auto py-3 scrollbar-thin">
        {menuItems.map((item) => {
          const isActive = isPathActive(item.path);

          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`w-full flex items-center gap-2.5 px-3 py-2 transition-all duration-200 group relative ${collapsed ? 'justify-center' : ''} ${getHoverClasses()} ${isActive ? getActiveClasses() : 'text-ncb-heading'}`}
              title={collapsed ? item.label : ''}
            >
              <span className={`transition-colors ${getActiveIconColor(isActive)}`}>
                {item.icon}
              </span>
              {!collapsed && (
                <span className="text-sm font-medium flex-1 text-left text-ncb-heading">
                  {item.label}
                </span>
              )}
              {isActive && !collapsed && (
                <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-r ${isSupervisor ? 'bg-ncb-status' : isAdmin ? 'bg-ncb-heading' : 'bg-ncb-blue'}`} />
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Section */}
      <div className="p-2 border-t border-ncb-divider">
        {!collapsed ? (
          <div className="text-center">
            <p className="text-[9px] text-ncb-heading/60 mt-0.5">© 2025 Rekava</p>
          </div>
        ) : (
          <div className="flex justify-center">
            <div className={`w-6 h-6 rounded-full bg-gradient-to-r ${getRoleGradient()} flex items-center justify-center text-white text-[10px] font-bold`}>
              {getUserInitial()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;