// src/pages/Promises.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  RefreshCw, 
  Download, 
  Search, 
  X, 
  CheckCircle, 
  XCircle, 
  Clock,
  Calendar,
  TrendingUp,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye
} from 'lucide-react';
import authService from '../services/auth.service';
import { authAxios } from '../services/api';

const Promises = () => {
  const navigate = useNavigate();
  const [promises, setPromises] = useState([]);
  const [filteredPromises, setFilteredPromises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statistics, setStatistics] = useState(null);
  
  // Calendar state
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [promisesByDate, setPromisesByDate] = useState({});
  
  // User role state
  const [userRole, setUserRole] = useState('officer');
  const [isSupervisor, setIsSupervisor] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(0);

  // Search timeout state
  const [searchTimeout, setSearchTimeout] = useState(null);

  const [filters, setFilters] = useState({
    status: '',
    promiseType: '',
    startDate: '',
    endDate: '',
    customerName: '',
    sortBy: 'promiseDate',
    sortOrder: 'asc'
  });

  // Get user info from auth service
  const getUserInfo = () => {
    const user = authService.getCurrentUser();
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

  // Group promises by date for calendar
  const groupPromisesByDate = (promisesList) => {
    const grouped = {};
    promisesList.forEach(promise => {
      if (promise.promiseDate) {
        const dateKey = new Date(promise.promiseDate).toDateString();
        if (!grouped[dateKey]) {
          grouped[dateKey] = [];
        }
        grouped[dateKey].push(promise);
      }
    });
    setPromisesByDate(grouped);
  };

  const fetchPromises = async () => {
    try {
      setLoading(true);
      setError(null);

      const userInfo = getUserInfo();
      
      setUserRole(userInfo.role);
      setIsSupervisor(userInfo.isSupervisor);
      setIsAdmin(userInfo.isAdmin);

      let endpoint = '/promises';
      let params = { ...filters };

      if (userInfo.role === 'officer') {
        endpoint = '/promises/my-promises';
        const { ...officerFilters } = filters;
        params = officerFilters;
      }

      const queryParams = new URLSearchParams();

      Object.entries(params).forEach(([key, value]) => {
        if (value && value !== '') {
          queryParams.append(key, value);
        }
      });

      const response = await authAxios.get(`${endpoint}?${queryParams.toString()}`);

      if (response.data.success) {
        let promisesData = [];
        let statsData = {};
        
        if (userInfo.role === 'officer') {
          promisesData = response.data.data?.promises || [];
          const summary = response.data.data?.summary || {};
          statsData = {
            total: summary.total || 0,
            pending: summary.pending || 0,
            fulfilled: summary.fulfilled || 0,
            broken: summary.broken || 0,
            fulfillmentRate: summary.fulfillmentRate || 0
          };
        } else {
          promisesData = response.data.data?.promises || [];
          statsData = response.data.data?.statistics || {};
        }

        setPromises(promisesData);
        setFilteredPromises(promisesData);
        setStatistics(statsData);
        groupPromisesByDate(promisesData);
        setTotalPages(Math.ceil(promisesData.length / rowsPerPage));
        setCurrentPage(1);
      } else {
        setError(response.data.message || 'Failed to load promises');
      }
    } catch (err) {
      console.error("Promises error:", err.response?.data || err.message);
      setError(err.response?.data?.message || "Failed to load promises data");

      if (err.response?.status === 401) {
        authService.logout();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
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
    
    fetchPromises();
  }, [filters.status, filters.promiseType, filters.startDate, filters.endDate]);

  useEffect(() => {
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    const timeout = setTimeout(() => {
      if (filters.customerName !== undefined) {
        fetchPromises();
      }
    }, 500);

    setSearchTimeout(timeout);

    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [filters.customerName]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters, promises.length]);

  const handleSearchChange = (value) => {
    setFilters(prev => ({
      ...prev,
      customerName: value
    }));
  };

  const clearSearch = () => {
    setFilters(prev => ({
      ...prev,
      customerName: ''
    }));
  };

  const formatDateDMY = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid date';
      const localDate = new Date(date.getTime() + (3 * 60 * 60 * 1000));
      const day = String(localDate.getDate()).padStart(2, '0');
      const month = String(localDate.getMonth() + 1).padStart(2, '0');
      const year = String(localDate.getFullYear()).slice(-2);
      return `${day}/${month}/${year}`;
    } catch (error) {
      return 'N/A';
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

  const getStatusConfig = (status) => {
    const statusMap = {
      'PENDING': { label: 'Pending', icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' },
      'FULFILLED': { label: 'Fulfilled', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
      'BROKEN': { label: 'Broken', icon: XCircle, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
    };
    return statusMap[status] || statusMap['PENDING'];
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handlePromiseClick = (promise) => {
    const customerId = promise.customerId?._id || promise.customerId;
    navigate(`/customers/${customerId}?activeTab=promises`);
  };

  const updatePromiseStatus = async (promiseId, status) => {
    try {
      const response = await authAxios.patch(`/promises/${promiseId}/status`, { status });
      if (response.data.success) {
        fetchPromises();
      }
    } catch (error) {
      console.error('Error updating promise:', error);
      setError(error.response?.data?.message || 'Failed to update promise');
      setTimeout(() => setError(null), 3000);
    }
  };

  const exportPromises = async () => {
    try {
      const response = await authAxios.get('/promises/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `promises_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting promises:', error);
      setError('Failed to export promises');
      setTimeout(() => setError(null), 3000);
    }
  };

  const clearAllFilters = () => {
    setFilters({
      status: '',
      promiseType: '',
      startDate: '',
      endDate: '',
      customerName: '',
      sortBy: 'promiseDate',
      sortOrder: 'asc'
    });
    setSelectedDate(null);
    setFilteredPromises(promises);
    setCurrentPage(1);
  };

  const hasActiveFilters = filters.status || filters.promiseType || filters.startDate || filters.endDate || filters.customerName;

  const handleRefresh = () => {
    fetchPromises();
    clearAllFilters();
    setCurrentPage(1);
    setSelectedDate(null);
  };

  // Calendar functions
  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  const changeMonth = (increment) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + increment, 1));
    setSelectedDate(null);
  };

  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < firstDay; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i);
      const dateKey = date.toDateString();
      const hasPromises = promisesByDate[dateKey] && promisesByDate[dateKey].length > 0;
      const isToday = date.toDateString() === new Date().toDateString();
      days.push({ day: i, date, hasPromises, isToday });
    }
    
    return days;
  };

  const handleDateClick = (date) => {
    setSelectedDate(date);
    const dateKey = date.toDateString();
    const promisesForDate = promisesByDate[dateKey] || [];
    setFilteredPromises(promisesForDate);
    setCurrentPage(1);
  };

  // Get paginated promises
  const paginatedPromises = filteredPromises.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Statistics Cards Data
  // Inside Promises.jsx, replace the statCards array with this conditional logic
  const isOfficer = !isSupervisor && !isAdmin;

  // Officer Style Stats Cards (Large gradient cards with p-4 padding)
  const officerStatCards = [
    {
      title: 'My Promises',
      value: statistics?.total || 0,
      icon: Calendar,
      color: 'from-ncb-heading to-ncb-heading-dark'
    },
    {
      title: 'Fulfilled',
      value: statistics?.fulfilled || 0,
      icon: CheckCircle,
      color: 'from-ncb-heading to-ncb-heading-dark'
    },
    {
      title: 'Pending',
      value: statistics?.pending || 0,
      icon: Clock,
      color: 'from-ncb-heading to-ncb-heading-dark'
    },
    {
      title: 'Broken',
      value: statistics?.broken || 0,
      icon: XCircle,
      color: 'from-ncb-heading to-ncb-heading-dark'
    }
  ];

  // Supervisor Style Stats Cards (Compact colored cards with p-3 padding)
  const supervisorStatCards = [
    {
      title: 'Total Promises',
      value: statistics?.total || 0,
      icon: Calendar,
      color: 'bg-purple-500'
    },
    {
      title: 'Fulfilled',
      value: statistics?.fulfilled || 0,
      icon: CheckCircle,
      color: 'bg-green-500'
    },
    {
      title: 'Pending',
      value: statistics?.pending || 0,
      icon: Clock,
      color: 'bg-yellow-500'
    },
    {
      title: 'Broken',
      value: statistics?.broken || 0,
      icon: XCircle,
      color: 'bg-red-500'
    }
  ];

  const statCards = isOfficer ? officerStatCards : supervisorStatCards;

  const calendarDays = getCalendarDays();
  const weekDays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
  
  // Update total pages when filtered promises change
  useEffect(() => {
    setTotalPages(Math.ceil(filteredPromises.length / rowsPerPage));
  }, [filteredPromises, rowsPerPage]);

  if (loading && !promises.length) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-ncb-text">Loading promises...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 py-1 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold mb-2 text-ncb-heading">
            Payment Promises
          </h1>
          <p className="text-xs text-ncb-text mt-0.5">
            {isSupervisor || isAdmin 
              ? 'Monitor and manage all payment commitments across your portfolio'
              : 'Track and manage your assigned payment commitments'}
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
          >
            <RefreshCw size={14} />
            Refresh
          </button>
          <button
            onClick={exportPromises}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-ncb-blue rounded-md hover:bg-ncb-blue-light transition-colors"
          >
            <Download size={14} />
            Export
          </button>
        </div>
      </div>

           {/* Stats Cards - Conditional styling based on role */}
      {isOfficer ? (
        // Officer Style - Large gradient cards
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
                      {stat.trend && (
                        <p className="text-[8px] text-green-600 mt-0.5 flex items-center gap-1">
                          <TrendingUp size={8} />
                          {stat.trend} fulfillment
                        </p>
                      )}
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {statCards.map((stat, idx) => {
            const Icon = stat.icon;
            return (
              <div key={idx} className="bg-white rounded-lg border border-gray-200 shadow-sm p-3">
                <div className={`p-1.5 rounded-lg ${stat.color} bg-opacity-10 inline-block mb-2`}>
                  <Icon size={14} className={stat.color.replace('bg-', 'text-')} />
                </div>
                <p className="text-[10px] font-semibold text-ncb-text uppercase tracking-wider">{stat.title}</p>
                <p className="text-base font-bold text-ncb-heading mt-0.5">{stat.value}</p>
                {stat.trend && (
                  <p className="text-[8px] text-green-600 mt-0.5 flex items-center gap-1">
                    <TrendingUp size={8} />
                    {stat.trend} fulfillment
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Filters - Single Line Layout */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-1.5">
          <div className="flex flex-wrap items-center gap-3">
            {/* Status Filter */}
            <select
              value={filters.status}
              onChange={(e) => handleFilterChange('status', e.target.value)}
              className="px-2 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="FULFILLED">Fulfilled</option>
              <option value="BROKEN">Broken</option>
            </select>

            {/* Promise Type Filter */}
            <select
              value={filters.promiseType}
              onChange={(e) => handleFilterChange('promiseType', e.target.value)}
              className="px-2 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
            >
              <option value="">All Types</option>
              <option value="FULL_PAYMENT">Full Payment</option>
              <option value="PARTIAL_PAYMENT">Partial Payment</option>
              <option value="SETTLEMENT">Settlement</option>
              <option value="PAYMENT_PLAN">Payment Plan</option>
            </select>

            {/* From Date */}
            <input
              type="date"
              placeholder="From"
              value={filters.startDate}
              onChange={(e) => handleFilterChange('startDate', e.target.value)}
              className="px-2 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
            />

            {/* To Date */}
            <input
              type="date"
              placeholder="To"
              value={filters.endDate}
              onChange={(e) => handleFilterChange('endDate', e.target.value)}
              className="px-2 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
            />

            {/* Search Customer */}
            <div className="relative flex-1 min-w-[200px]">
              <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-ncb-text" />
              <input
                type="text"
                placeholder="Search customer..."
                value={filters.customerName || ''}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full pl-8 pr-7 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
              />
              {filters.customerName && (
                <button
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-ncb-text hover:text-ncb-heading transition-colors"
                >
                  <X size={12} />
                </button>
              )}
            </div>

            {/* Clear Filters Button */}
            {hasActiveFilters && (
              <button
                onClick={clearAllFilters}
                className="text-xs text-ncb-blue hover:underline whitespace-nowrap"
              >
                Clear all
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-2 px-3 py-2 bg-error/10 border border-error/20 rounded-lg text-error text-xs">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Content Grid - Same height cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Promises Table - 2/3 width */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
            <div className="px-4 py-2 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-ncb-heading">
                <Clock size={12} className="inline-block mr-1" />
                {isSupervisor || isAdmin ? 'All Promises' : 'My Promises'}
                {selectedDate && (
                  <span className="ml-2 text-[10px] font-normal text-ncb-text">
                    - {selectedDate.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                )}
              </h3>
              {selectedDate && (
                <button
                  onClick={() => {
                    setSelectedDate(null);
                    setFilteredPromises(promises);
                    setCurrentPage(1);
                  }}
                  className="text-[10px] text-ncb-blue hover:text-ncb-blue-light transition-colors"
                >
                  Clear Filter
                </button>
              )}
            </div>
            <div className="flex-1">
              {filteredPromises.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-50 flex items-center justify-center">
                    <Calendar size={20} className="text-ncb-text" />
                  </div>
                  <p className="text-xs text-ncb-heading font-medium mb-1">No Promises Found</p>
                  <p className="text-[10px] text-ncb-text">
                    {selectedDate 
                      ? `No promises scheduled for ${selectedDate.toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })}`
                      : hasActiveFilters 
                        ? 'Try adjusting your search or filter criteria'
                        : 'No payment promises have been recorded yet'}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 max-h-[400px] overflow-y-auto">
                  {paginatedPromises.map((promise, idx) => {
                    const statusConfig = getStatusConfig(promise.status);
                    const StatusIcon = statusConfig.icon;
                    const dueDate = formatDateDMY(promise.promiseDate);
                    const isOverdue = promise.status === 'PENDING' && new Date(promise.promiseDate) < new Date();

                    return (
                      <div
                        key={promise._id || idx}
                        onClick={() => handlePromiseClick(promise)}
                        className="py-2 px-4 hover:bg-gray-50 transition-colors cursor-pointer group"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-xs font-medium text-ncb-heading">
                                {promise.customerId?.name || promise.customerName}
                              </p>
                              {isOverdue && (
                                <span className="text-[8px] text-red-600 font-semibold">Overdue</span>
                              )}
                            </div>
                            <p className="text-[10px] text-ncb-text mt-0.5">
                              {promise.phoneNumber}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold text-ncb-heading">
                              {formatCurrency(promise.promiseAmount)}
                            </p>
                            <div className="flex items-center justify-end gap-2 mt-1">
                              <div className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full ${statusConfig.bg}`}>
                                <StatusIcon size={8} className={statusConfig.color} />
                                <span className={`text-[9px] font-medium ${statusConfig.color}`}>
                                  {statusConfig.label}
                                </span>
                              </div>
                              <p className="text-[9px] text-ncb-text">{dueDate}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Calendar - 1/3 width */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
            <div className="px-4 py-2 border-b border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-ncb-heading flex items-center gap-1.5">
                  <Calendar size={12} />
                  Promise Calendar
                </h3>
                <div className="flex gap-1">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="p-1 rounded hover:bg-gray-100 transition-colors"
                  >
                    <ChevronLeft size={14} className="text-ncb-text" />
                  </button>
                  <span className="text-[10px] font-medium text-ncb-heading px-2">
                    {currentDate.toLocaleString('default', { month: 'short', year: 'numeric' })}
                  </span>
                  <button
                    onClick={() => changeMonth(1)}
                    className="p-1 rounded hover:bg-gray-100 transition-colors"
                  >
                    <ChevronRight size={14} className="text-ncb-text" />
                  </button>
                </div>
              </div>
            </div>
            <div className="p-3 flex-1">
              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 text-center mb-2">
                {weekDays.map((day, idx) => (
                  <div key={`weekday-${idx}`} className="text-[9px] font-bold text-ncb-heading py-1">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day, idx) => (
                  <div
                    key={`cal-day-${idx}`}
                    onClick={() => day && handleDateClick(day.date)}
                    className={`
                      aspect-square flex items-center justify-center rounded-md cursor-pointer transition-colors text-[11px]
                      ${!day ? 'invisible' : ''}
                      ${day?.hasPromises ? 'bg-ncb-blue/10 text-ncb-blue font-semibold' : 'hover:bg-gray-100'}
                      ${day?.isToday ? 'ring-2 ring-ncb-blue bg-ncb-blue/5 font-bold' : ''}
                      ${selectedDate?.toDateString() === day?.date?.toDateString() ? 'bg-ncb-blue text-white' : ''}
                    `}
                  >
                    {day?.day}
                  </div>
                ))}
              </div>
              
              {/* Selected Date Indicator */}
              {selectedDate && (
                <div className="mt-3 pt-2 border-t border-gray-200">
                  <p className="text-[9px] text-ncb-text text-center">
                    {filteredPromises.length} promise{filteredPromises.length !== 1 ? 's' : ''} on this date
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Promises;