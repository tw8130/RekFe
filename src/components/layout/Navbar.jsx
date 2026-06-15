import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ChevronDown, Bell, LogOut, Settings, User, Search } from 'lucide-react';
import authService from '../../services/auth.service';
import NotificationBell from '../common/NotificationBell';

const Navbar = ({ onMenuToggle, sidebarCollapsed, onSearch, searchValue = '' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [isSupervisor, setIsSupervisor] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchValue);
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);
  const searchTimeoutRef = useRef(null);

  // Pages that should show search bar
  const isCustomersPage = location.pathname === '/customers';
  const isTransactionsPage = location.pathname === '/transactions';

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
    if (currentUser) {
      setIsSupervisor(currentUser.role === 'supervisor' || currentUser.role === 'SUPERVISOR');
      setIsAdmin(currentUser.role === 'admin' || currentUser.role === 'ADMIN');
    }
  }, []);

  useEffect(() => {
    setLocalSearch(searchValue);
  }, [searchValue]);

  useEffect(() => {
    if (!isCustomersPage && !isTransactionsPage && onSearch) {
      onSearch('');
    }
  }, [isCustomersPage, isTransactionsPage, onSearch]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        dropdownRef.current && 
        buttonRef.current &&
        !dropdownRef.current.contains(event.target) && 
        !buttonRef.current.contains(event.target)
      ) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setLocalSearch(value);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      if (onSearch) {
        onSearch(value);
      }
    }, 300);
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/supervisor') return 'Supervisor Dashboard';
    if (path === '/supervisor/dashboard') return 'Supervisor Dashboard';
    if (path === '/admin') return 'Admin Dashboard';
    if (path === '/admin/dashboard') return 'Admin Dashboard';
    if (path === '/dashboard') return 'Dashboard';
    if (path === '/officers') return 'Officers Management';
    if (path === '/customers') return 'Customers';
    if (path === '/payments') return 'Payments';
    if (path === '/transactions') return 'Transactions';
    if (path === '/promises') return 'Payment Promises';
    if (path === '/reports') return 'Reports';
    if (path === '/settings') return 'Settings';
    if (path === '/profile') return 'My Profile';
    return 'Rekava';
  };

  const getUserInitial = () => {
    if (user?.firstName) return user.firstName.charAt(0).toUpperCase();
    if (user?.name) return user.name.charAt(0).toUpperCase();
    if (user?.username) return user.username.charAt(0).toUpperCase();
    if (isSupervisor) return 'S';
    if (isAdmin) return 'A';
    return 'O';
  };

  const getUserFullName = () => {
    if (user?.firstName && user?.lastName) return `${user.firstName} ${user.lastName}`;
    if (user?.name) return user.name;
    if (user?.username) return user.username;
    return 'Collections Officer';
  };

  const getUserEmail = () => {
    if (user?.email) return user.email;
    return 'officer@rekava.com';
  };

  const getUserRole = () => {
    if (isSupervisor) return 'Supervisor';
    if (isAdmin) return 'Administrator';
    if (user?.role === 'officer' || user?.role === 'OFFICER') return 'Collections Officer';
    return user?.role || 'Officer';
  };

  const getSearchPlaceholder = () => {
    if (isCustomersPage) return 'Search customers by name, phone, ID...';
    if (isTransactionsPage) return 'Search transactions by ID, customer, amount...';
    return 'Search...';
  };

  const pageTitle = getPageTitle();
  const showSearchBar = isCustomersPage || isTransactionsPage;

  return (
    <nav 
      className={`fixed top-0 right-0 h-[58px] bg-ncb-white border-b border-ncb-divider z-20 transition-all duration-300 shadow-sm ${
        sidebarCollapsed ? 'left-[52px]' : 'left-[200px]'
      }`}
    >
      <div className="h-full px-4 flex items-center justify-between">
        {/* Left Section - Page Title */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuToggle}
            className="p-2 rounded-md hover:bg-ncb-lightbg transition-colors text-ncb-heading lg:hidden"
            aria-label="Toggle sidebar"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 className="text-xl mt-3 font-semibold text-ncb-heading">{pageTitle}</h1>
        </div>

        {/* Right Section - Search, Notifications and User Menu */}
        <div className="flex items-center gap-4">
          {/* Search Bar - Shows on Customers and Transactions pages */}
          {showSearchBar && (
            <div className="relative">
              <input
                type="text"
                value={localSearch}
                onChange={handleSearchChange}
                placeholder={getSearchPlaceholder()}
                className="w-64 pl-4 pr-9 py-1.5 text-sm text-ncb-heading bg-ncb-white border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent transition-all duration-200"
              />
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-ncb-text" />
            </div>
          )}

          {/* Integrated Notification Bell Component */}
          <NotificationBell />

          {/* User Menu */}
          <div className="relative">
            <button
              ref={buttonRef}
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1 rounded-lg hover:bg-ncb-lightbg transition-all duration-200 group"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-ncb-heading to-ncb-heading-dark flex items-center justify-center text-white font-semibold text-sm">
                {getUserInitial()}
              </div>
              <ChevronDown className={`w-4 h-4 text-ncb-heading transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {showUserMenu && (
              <div
                ref={dropdownRef}
                className="absolute right-0 mt-2 w-72 bg-ncb-white rounded-lg border border-ncb-divider shadow-dropdown py-2 z-50 animate-slide-down"
              >
                <div className="px-4 py-3 border-b border-ncb-divider">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-ncb-heading to-ncb-heading-dark flex items-center justify-center text-white font-semibold text-base">
                      {getUserInitial()}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-ncb-heading">{getUserFullName()}</p>
                      <p className="text-xs text-ncb-text mt-0.5">{getUserEmail()}</p>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-ncb-blue/10 text-ncb-blue">
                      {getUserRole()}
                    </span>
                  </div>
                </div>

                <div className="py-1">
                  <button
                    onClick={() => {
                      navigate('/profile');
                      setShowUserMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-ncb-text hover:bg-ncb-lightbg hover:text-ncb-heading transition-colors flex items-center gap-3"
                  >
                    <User size={16} />
                    My Profile
                  </button>

                  <button
                    onClick={() => {
                      navigate('/settings');
                      setShowUserMenu(false);
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-ncb-text hover:bg-ncb-lightbg hover:text-ncb-heading transition-colors flex items-center gap-3"
                  >
                    <Settings size={16} />
                    Settings
                  </button>
                </div>

                <div className="border-t border-ncb-divider my-1"></div>

                <button
                  onClick={handleLogout}
                  className="w-full px-4 py-2 text-left text-sm text-error hover:bg-error/10 transition-colors flex items-center gap-3"
                >
                  <LogOut size={16} />
                  Log out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;