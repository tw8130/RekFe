// src/pages/CustomerPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RefreshCw,
  Users,
  Wallet,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { authAxios } from '../services/api';
import authService from '../services/auth.service';
import CustomerTable from '../components/common/CustomerTable';

const CustomerPage = ({ onSearch, searchValue = '' }) => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [filteredCustomers, setFilteredCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  const [userRole, setUserRole] = useState('officer');
  const [isSupervisor, setIsSupervisor] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const getOfficerNameForSearch = (customer) => {
    if (customer.assignedToUser) {
      const user = customer.assignedToUser;
      if (user.firstName || user.lastName) {
        return `${user.firstName || ''} ${user.lastName || ''}`.trim();
      }
      if (user.username) return user.username;
      if (user.name) return user.name;
    }
    if (customer.assignedToOfficer) {
      if (customer.assignedToOfficer.firstName || customer.assignedToOfficer.lastName) {
        return `${customer.assignedToOfficer.firstName || ''} ${customer.assignedToOfficer.lastName || ''}`.trim();
      }
      if (customer.assignedToOfficer.username) return customer.assignedToOfficer.username;
    }
    return '';
  };

  useEffect(() => {
    setSearchTerm(searchValue);
  }, [searchValue]);

  const getUserInfo = () => {
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    if (!user) return { role: 'officer', isSupervisor: false, isAdmin: false };

    const role = user.role?.toLowerCase() || 'officer';
    const isSupervisorUser = role === 'supervisor';
    const isAdminUser = role === 'admin';

    return {
      role,
      isSupervisor: isSupervisorUser,
      isAdmin: isAdminUser,
      userId: user.id || user._id,
      username: user.username
    };
  };

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      authService.logout();
      navigate('/login');
      return;
    }

    const userInfo = getUserInfo();
    setUserRole(userInfo.role);
    setIsSupervisor(userInfo.isSupervisor);
    setIsAdmin(userInfo.isAdmin);

    fetchData();
  }, []);

  useEffect(() => {
    let result = [...customers];

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(customer => {
        const officerName = getOfficerNameForSearch(customer).toLowerCase();
        
        return (
          customer.name?.toLowerCase().includes(term) ||
          customer.email?.toLowerCase().includes(term) ||
          customer.phoneNumber?.includes(term) ||
          customer.customerId?.toLowerCase().includes(term) ||
          customer.nationalId?.includes(term) ||
          officerName.includes(term)
        );
      });
    }

    if (statusFilter) {
      if (statusFilter === 'active') {
        result = result.filter(customer => customer.isActive === true);
      } else if (statusFilter === 'inactive') {
        result = result.filter(customer => customer.isActive === false);
      } else if (statusFilter === 'arrears') {
        result = result.filter(customer => parseFloat(customer.arrears || 0) > 0);
      } else if (statusFilter === 'current') {
        result = result.filter(customer => parseFloat(customer.arrears || 0) === 0);
      }
    }

    setFilteredCustomers(result);
    setTotalPages(Math.ceil(result.length / rowsPerPage));
    setCurrentPage(1);
  }, [customers, searchTerm, statusFilter, rowsPerPage]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      if (!authService.isAuthenticated()) {
        authService.logout();
        navigate('/login');
        return;
      }

      const userInfo = getUserInfo();
      const route = userInfo.isSupervisor || userInfo.isAdmin 
        ? '/customers?include=assignedToUser' 
        : '/customers/assigned-to-me?include=assignedToUser';

      const response = await authAxios.get(route);

      let customersData = [];
      if (response.data.success) {
        if (response.data.data?.items) {
          customersData = response.data.data.items;
        } else if (response.data.data?.customers) {
          customersData = response.data.data.customers;
        } else if (Array.isArray(response.data.data)) {
          customersData = response.data.data;
        } else if (Array.isArray(response.data.customers)) {
          customersData = response.data.customers;
        }
      }

      const sortedCustomers = customersData.sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB - dateA;
      });

      setCustomers(sortedCustomers);
      setFilteredCustomers(sortedCustomers);

    } catch (error) {
      console.error('Error fetching data:', error);
      if (error.response?.status === 401) {
        authService.logout();
        navigate('/login');
        return;
      }
      setError(error.response?.data?.message || 'Failed to load customer data');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    const numAmount = parseFloat(amount || 0);
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(numAmount);
  };

  const handleRefresh = () => {
    fetchData();
    setSearchTerm('');
    setStatusFilter('');
    setCurrentPage(1);
    if (onSearch) {
      onSearch('');
    }
  };

  const paginatedCustomers = filteredCustomers.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Calculate stats - Conditional styling based on role
  const totalCustomers = customers.length;
  const totalPortfolio = customers.reduce((sum, c) => sum + parseFloat(c.loanBalance || 0), 0);
  const totalArrears = customers.reduce((sum, c) => sum + parseFloat(c.arrears || 0), 0);
  
  const isOfficer = !isSupervisor && !isAdmin;

  // Officer Style Stats Cards (Large gradient cards with p-4 padding)
  const officerStatCards = [
    {
      title: 'My Customers',
      value: totalCustomers,
      icon: Users,
      color: 'from-ncb-heading to-ncb-heading-dark'
    },
    {
      title: 'My Portfolio',
      value: formatCurrency(totalPortfolio),
      icon: Wallet,
      color: 'from-ncb-heading to-ncb-heading-dark'
    },
    {
      title: 'My Arrears',
      value: formatCurrency(totalArrears),
      icon: AlertCircle,
      color: 'from-ncb-heading to-ncb-heading-dark'
    }
  ];

  // Supervisor Style Stats Cards (Compact colored cards with p-3 padding)
  const supervisorStatCards = [
    {
      title: 'Total Customers',
      value: totalCustomers,
      icon: Users,
      color: 'bg-blue-500'
    },
    {
      title: 'Total Portfolio',
      value: formatCurrency(totalPortfolio),
      icon: Wallet,
      color: 'bg-purple-500'
    },
    {
      title: 'Total Arrears',
      value: formatCurrency(totalArrears),
      icon: AlertCircle,
      color: 'bg-red-500'
    }
  ];

  const statCards = isOfficer ? officerStatCards : supervisorStatCards;
  const isOfficerView = isOfficer;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-ncb-text">Loading customers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={isOfficerView ? "px-3 py-1 space-y-3" : "px-4 py-5 space-y-5 bg-gray-50 min-h-screen"}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={isOfficerView ? "text-base font-bold mb-2 text-ncb-heading" : "text-xl font-bold text-ncb-heading"}>
            {isSupervisor || isAdmin ? 'Customer Management' : 'My Customers'}
          </h1>
          <p className="text-xs text-ncb-text mt-0.5">
            {isSupervisor || isAdmin
              ? 'Manage all customer accounts'
              : 'View and manage your assigned customers'}
          </p>
        </div>
        <div className="flex gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
          >
            <option value="">All Status</option>
            <option value="arrears">In Arrears</option>
            <option value="current">Current</option>
          </select>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards - Conditional styling based on role */}
      {isOfficerView ? (
        // Officer Style - Large gradient cards
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-card-hover transition-all duration-200">
                <div className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-[10px] font-semibold text-ncb-text uppercase tracking-wider">
                        {stat.title}
                      </p>
                      <p className="text-lg font-bold text-ncb-heading mt-1">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`p-2 rounded-lg bg-gradient-to-r ${stat.color}`}>
                      <Icon size={18} className="text-white" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        // Supervisor Style - Compact colored cards
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="bg-white rounded-lg border border-gray-200 shadow-sm p-3">
                <div className={`p-1.5 rounded-lg ${stat.color} bg-opacity-10 inline-block mb-2`}>
                  <Icon size={14} className={stat.color.replace('bg-', 'text-')} />
                </div>
                <p className="text-[10px] font-semibold text-ncb-text uppercase tracking-wider">{stat.title}</p>
                <p className="text-base font-bold text-ncb-heading mt-0.5">{stat.value}</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-2 px-3 py-2 bg-error/10 border border-error/20 rounded-lg text-error text-xs">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* Customers Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <CustomerTable
            customers={paginatedCustomers}
            loading={loading}
            isSupervisor={isSupervisor}
            isAdmin={isAdmin}
          />
        </div>

        {/* Pagination */}
        {filteredCustomers.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between bg-gray-50">
            <div className="text-[10px] text-ncb-text">
              Showing {((currentPage - 1) * rowsPerPage) + 1} to {Math.min(currentPage * rowsPerPage, filteredCustomers.length)} of {filteredCustomers.length}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={14} className="text-ncb-text" />
              </button>
              <span className="text-[11px] text-ncb-text">Page {currentPage} of {totalPages}</span>
              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1 rounded hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight size={14} className="text-ncb-text" />
              </button>
              <select
                value={rowsPerPage}
                onChange={(e) => {
                  setRowsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="ml-2 px-2 py-1 text-[10px] text-ncb-heading bg-white border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-ncb-blue"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerPage;