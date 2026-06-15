// src/pages/ReportsPage.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RefreshCw,
  Download,
  Users,
  Wallet,
  Receipt,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  FileText,
  Table,
  X,
  DollarSign,
  FileSpreadsheet,
  Image
} from 'lucide-react';
import authService from '../services/auth.service';
import { authAxios } from '../services/api';
import reportExportService from '../services/reportExportService';
import chartExportService from '../services/chartExportService';

const ReportsPage = ({ onSearch, searchValue = '' }) => {
  const navigate = useNavigate();
  const reportRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [exportLoading, setExportLoading] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [selectedReportType, setSelectedReportType] = useState('customers');
  const [selectedTimeRange, setSelectedTimeRange] = useState('today');
  const [customDateRange, setCustomDateRange] = useState({
    startDate: '',
    endDate: ''
  });

  const [customersReport, setCustomersReport] = useState({
    data: [],
    summary: {
      totalCustomers: 0,
      totalLoanPortfolio: 0,
      totalArrears: 0,
      activeCustomers: 0,
      inArrears: 0
    }
  });

  const [transactionsReport, setTransactionsReport] = useState({
    data: [],
    summary: {
      totalTransactions: 0,
      totalAmount: 0,
      successfulCount: 0,
      failedCount: 0,
      pendingCount: 0,
      averageAmount: 0
    }
  });

  const [promisesReport, setPromisesReport] = useState({
    data: [],
    summary: {
      totalPromises: 0,
      totalAmount: 0,
      fulfilledCount: 0,
      brokenCount: 0,
      pendingCount: 0,
      fulfillmentRate: 0
    }
  });

  const [userRole, setUserRole] = useState('officer');
  const [isSupervisor, setIsSupervisor] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const formatCurrency = (amount) => {
    const numAmount = parseFloat(amount || 0);
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(numAmount);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-KE').format(num || 0);
  };

  const formatDateDMY = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      const localDate = new Date(date.getTime() + (3 * 60 * 60 * 1000));
      const day = String(localDate.getDate()).padStart(2, '0');
      const month = String(localDate.getMonth() + 1).padStart(2, '0');
      const year = String(localDate.getFullYear()).slice(-2);
      return `${day}/${month}/${year}`;
    } catch { return 'N/A'; }
  };

  const formatDateTimeDMY = (dateString) => {
    if (!dateString) return { date: 'N/A', time: '', full: 'N/A' };
    try {
      const date = new Date(dateString);
      const localDate = new Date(date.getTime() + (3 * 60 * 60 * 1000));
      const day = String(localDate.getDate()).padStart(2, '0');
      const month = String(localDate.getMonth() + 1).padStart(2, '0');
      const year = String(localDate.getFullYear()).slice(-2);
      const hours = String(localDate.getHours()).padStart(2, '0');
      const minutes = String(localDate.getMinutes()).padStart(2, '0');
      return { date: `${day}/${month}/${year}`, time: `${hours}:${minutes}`, full: `${day}/${month}/${year} ${hours}:${minutes}` };
    } catch { return { date: 'N/A', time: '', full: 'N/A' }; }
  };

  const getStatusConfig = (status) => {
    const statusUpper = status?.toUpperCase();
    switch (statusUpper) {
      case 'SUCCESS':
      case 'FULFILLED':
        return { icon: CheckCircle, label: status, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' };
      case 'FAILED':
      case 'BROKEN':
        return { icon: XCircle, label: status, color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' };
      case 'PENDING':
        return { icon: Clock, label: status, color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' };
      default:
        return { icon: AlertCircle, label: status || 'Unknown', color: 'text-gray-500', bg: 'bg-gray-50', border: 'border-gray-200' };
    }
  };

  const getUserInfo = () => {
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    if (!user) return { role: 'officer', isSupervisor: false, isAdmin: false };
    const role = user.role?.toLowerCase() || 'officer';
    return {
      role,
      isSupervisor: role === 'supervisor',
      isAdmin: role === 'admin',
      userId: user.id || user._id,
      username: user.username
    };
  };

  const getDateRange = () => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let startDate = new Date(today);
    let endDate = new Date(today);
    endDate.setHours(23, 59, 59, 999);

    if (selectedTimeRange === 'today') {
      // Already set
    } else if (selectedTimeRange === 'week') {
      startDate.setDate(today.getDate() - today.getDay());
    } else if (selectedTimeRange === 'month') {
      startDate.setDate(1);
    } else if (selectedTimeRange === 'custom' && customDateRange.startDate && customDateRange.endDate) {
      startDate = new Date(customDateRange.startDate);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(customDateRange.endDate);
      endDate.setHours(23, 59, 59, 999);
    }

    return {
      startDate: startDate.toISOString().split('T')[0],
      endDate: endDate.toISOString().split('T')[0],
      startDateTime: startDate.toISOString(),
      endDateTime: endDate.toISOString()
    };
  };

  const fetchReportData = async () => {
    try {
      setLoading(true);
      setError(null);
      const userInfo = getUserInfo();
      setUserRole(userInfo.role);
      setIsSupervisor(userInfo.isSupervisor);
      setIsAdmin(userInfo.isAdmin);

      const dateRange = getDateRange();

      if (selectedReportType === 'customers') {
        await fetchCustomersReport(dateRange, userInfo);
      } else if (selectedReportType === 'transactions') {
        await fetchTransactionsReport(dateRange, userInfo);
      } else if (selectedReportType === 'promises') {
        await fetchPromisesReport(dateRange, userInfo);
      }
    } catch (err) {
      console.error("Reports error:", err);
      setError(err.response?.data?.message || "Failed to load report data");
      if (err.response?.status === 401) {
        authService.logout();
        navigate("/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomersReport = async (dateRange, userInfo) => {
    try {
      let endpoint = '/reports/customers';
      let params = { startDate: dateRange.startDateTime, endDate: dateRange.endDateTime };

      if (userInfo.role === 'officer') {
        endpoint = '/reports/assigned-to-me/customers';
      }

      const response = await authAxios.get(endpoint, { params });

      if (response.data.success) {
        const reportData = response.data.data;
        setCustomersReport({
          data: reportData.customers || [],
          summary: reportData.summary || {
            totalCustomers: 0,
            totalLoanPortfolio: 0,
            totalArrears: 0,
            activeCustomers: 0,
            inArrears: 0
          }
        });
      }
    } catch (error) {
      console.error('Error fetching customers report:', error);
      throw error;
    }
  };

  const fetchTransactionsReport = async (dateRange, userInfo) => {
    try {
      const response = await authAxios.get('/reports/transactions', {
        params: { startDate: dateRange.startDateTime, endDate: dateRange.endDateTime }
      });

      if (response.data.success) {
        const reportData = response.data.data;
        setTransactionsReport({
          data: reportData.transactions || [],
          summary: reportData.summary || {
            totalTransactions: 0,
            totalAmount: 0,
            successfulCount: 0,
            failedCount: 0,
            pendingCount: 0,
            averageAmount: 0
          }
        });
      }
    } catch (error) {
      console.error('Error fetching transactions report:', error);
      throw error;
    }
  };

  const fetchPromisesReport = async (dateRange, userInfo) => {
    try {
      const response = await authAxios.get('/reports/promises', {
        params: { startDate: dateRange.startDateTime, endDate: dateRange.endDateTime }
      });

      if (response.data.success) {
        const reportData = response.data.data;
        setPromisesReport({
          data: reportData.promises || [],
          summary: reportData.summary || {
            totalPromises: 0,
            totalAmount: 0,
            fulfilledCount: 0,
            brokenCount: 0,
            pendingCount: 0,
            fulfillmentRate: 0
          }
        });
      }
    } catch (error) {
      console.error('Error fetching promises report:', error);
      throw error;
    }
  };

  // Prepare data for export
  const prepareExportData = () => {
    let items = [];
    let totalAmount = 0;
    let successCount = 0;

    if (selectedReportType === 'customers') {
      items = customersReport.data;
      totalAmount = customersReport.summary.totalLoanPortfolio;
      successCount = customersReport.summary.activeCustomers;
    } else if (selectedReportType === 'transactions') {
      items = transactionsReport.data;
      totalAmount = transactionsReport.summary.totalAmount;
      successCount = transactionsReport.summary.successfulCount;
    } else if (selectedReportType === 'promises') {
      items = promisesReport.data;
      totalAmount = promisesReport.summary.totalAmount;
      successCount = promisesReport.summary.fulfilledCount;
    }

    const totalRecords = items.length;
    const averageValue = totalRecords > 0 ? totalAmount / totalRecords : 0;
    const successRate = totalRecords > 0 ? (successCount / totalRecords) * 100 : 0;

    // Calculate highest and lowest
    let highestValue = 0;
    let lowestValue = Infinity;
    items.forEach(item => {
      let val = 0;
      if (selectedReportType === 'customers') val = parseFloat(item.loanBalance || 0);
      else if (selectedReportType === 'transactions') val = parseFloat(item.amount || 0);
      else if (selectedReportType === 'promises') val = parseFloat(item.promiseAmount || 0);

      if (val > highestValue) highestValue = val;
      if (val < lowestValue && val > 0) lowestValue = val;
    });
    if (lowestValue === Infinity) lowestValue = 0;

    // Prepare metrics
    const metrics = [];
    if (selectedReportType === 'customers') {
      metrics.push(
        { label: 'Total Customers', value: customersReport.summary.totalCustomers, target: '50', status: customersReport.summary.totalCustomers >= 50 },
        { label: 'Active Customers', value: customersReport.summary.activeCustomers, target: '40', status: customersReport.summary.activeCustomers >= 40 },
        { label: 'In Arrears', value: customersReport.summary.inArrears, target: '5', status: customersReport.summary.inArrears <= 5 },
        { label: 'Loan Portfolio', value: formatCurrency(customersReport.summary.totalLoanPortfolio), target: 'KES 10,000,000', status: customersReport.summary.totalLoanPortfolio >= 10000000 },
        { label: 'Total Arrears', value: formatCurrency(customersReport.summary.totalArrears), target: 'KES 500,000', status: customersReport.summary.totalArrears <= 500000 }
      );
    } else if (selectedReportType === 'transactions') {
      metrics.push(
        { label: 'Total Transactions', value: transactionsReport.summary.totalTransactions, target: '100', status: transactionsReport.summary.totalTransactions >= 100 },
        { label: 'Successful', value: transactionsReport.summary.successfulCount, target: '80', status: transactionsReport.summary.successfulCount >= 80 },
        { label: 'Failed', value: transactionsReport.summary.failedCount, target: '10', status: transactionsReport.summary.failedCount <= 10 },
        { label: 'Success Rate', value: `${((transactionsReport.summary.successfulCount / transactionsReport.summary.totalTransactions) * 100 || 0).toFixed(1)}%`, target: '80%', status: ((transactionsReport.summary.successfulCount / transactionsReport.summary.totalTransactions) * 100 || 0) >= 80 }
      );
    } else if (selectedReportType === 'promises') {
      metrics.push(
        { label: 'Total Promises', value: promisesReport.summary.totalPromises, target: '50', status: promisesReport.summary.totalPromises >= 50 },
        { label: 'Fulfilled', value: promisesReport.summary.fulfilledCount, target: '40', status: promisesReport.summary.fulfilledCount >= 40 },
        { label: 'Broken', value: promisesReport.summary.brokenCount, target: '5', status: promisesReport.summary.brokenCount <= 5 },
        { label: 'Fulfillment Rate', value: `${promisesReport.summary.fulfillmentRate?.toFixed(1) || 0}%`, target: '80%', status: (promisesReport.summary.fulfillmentRate || 0) >= 80 }
      );
    }

    return {
      items,
      totalRecords,
      totalAmount,
      averageValue,
      successRate,
      highestValue,
      lowestValue,
      metrics
    };
  };


  // Excel Export
  const handleExportExcel = () => {
    try {
      setExportLoading(true);
      const userInfo = getUserInfo();
      const dateRange = getDateRange();
      const exportData = prepareExportData();

      // Add additional metrics for better reporting
      exportData.metrics = prepareMetrics();
      exportData.successRate = calculateSuccessRate();

      reportExportService.generateExcelReport(
        exportData,
        selectedReportType,
        userInfo.username || userInfo.name || 'Officer',
        { startDate: dateRange.startDate, endDate: dateRange.endDate }
      );
      setShowExportDialog(false);
    } catch (error) {
      console.error('Excel export error:', error);
      setError('Failed to generate Excel report');
      setTimeout(() => setError(null), 3000);
    } finally {
      setExportLoading(false);
    }
  };

  // PDF Export
  const handleExportPDF = () => {
    try {
      setExportLoading(true);
      const userInfo = getUserInfo();
      const dateRange = getDateRange();
      const exportData = prepareExportData();

      exportData.metrics = prepareMetrics();
      exportData.successRate = calculateSuccessRate();

      reportExportService.generatePDFReport(
        exportData,
        selectedReportType,
        userInfo.username || userInfo.name || 'Officer',
        { startDate: dateRange.startDate, endDate: dateRange.endDate }
      );
      setShowExportDialog(false);
    } catch (error) {
      console.error('PDF export error:', error);
      setError('Failed to generate PDF report');
      setTimeout(() => setError(null), 3000);
    } finally {
      setExportLoading(false);
    }
  };

  // Helper function to calculate success rate
  const calculateSuccessRate = () => {
    if (selectedReportType === 'transactions') {
      const total = transactionsReport.summary.totalTransactions;
      const successful = transactionsReport.summary.successfulCount;
      return total > 0 ? (successful / total) * 100 : 0;
    } else if (selectedReportType === 'promises') {
      return promisesReport.summary.fulfillmentRate || 0;
    } else if (selectedReportType === 'customers') {
      const active = customersReport.summary.activeCustomers;
      const total = customersReport.summary.totalCustomers;
      return total > 0 ? (active / total) * 100 : 0;
    }
    return 0;
  };

  // Helper function to prepare metrics
  const prepareMetrics = () => {
    const metrics = [];

    if (selectedReportType === 'customers') {
      metrics.push(
        { label: 'Total Customers', value: customersReport.summary.totalCustomers, target: '50', status: customersReport.summary.totalCustomers >= 50 },
        { label: 'Active Customers', value: customersReport.summary.activeCustomers, target: '40', status: customersReport.summary.activeCustomers >= 40 },
        { label: 'In Arrears', value: customersReport.summary.inArrears, target: '5', status: customersReport.summary.inArrears <= 5 },
        { label: 'Loan Portfolio', value: formatCurrency(customersReport.summary.totalLoanPortfolio), target: 'KES 10,000,000', status: customersReport.summary.totalLoanPortfolio >= 10000000 }
      );
    } else if (selectedReportType === 'transactions') {
      const successRate = (transactionsReport.summary.successfulCount / transactionsReport.summary.totalTransactions) * 100 || 0;
      metrics.push(
        { label: 'Total Transactions', value: transactionsReport.summary.totalTransactions, target: '100', status: transactionsReport.summary.totalTransactions >= 100 },
        { label: 'Successful', value: transactionsReport.summary.successfulCount, target: '80', status: transactionsReport.summary.successfulCount >= 80 },
        { label: 'Failed', value: transactionsReport.summary.failedCount, target: '10', status: transactionsReport.summary.failedCount <= 10 },
        { label: 'Success Rate', value: `${successRate.toFixed(1)}%`, target: '80%', status: successRate >= 80 }
      );
    } else if (selectedReportType === 'promises') {
      metrics.push(
        { label: 'Total Promises', value: promisesReport.summary.totalPromises, target: '50', status: promisesReport.summary.totalPromises >= 50 },
        { label: 'Fulfilled', value: promisesReport.summary.fulfilledCount, target: '40', status: promisesReport.summary.fulfilledCount >= 40 },
        { label: 'Broken', value: promisesReport.summary.brokenCount, target: '5', status: promisesReport.summary.brokenCount <= 5 },
        { label: 'Fulfillment Rate', value: `${promisesReport.summary.fulfillmentRate?.toFixed(1) || 0}%`, target: '80%', status: (promisesReport.summary.fulfillmentRate || 0) >= 80 }
      );
    }

    return metrics;
  };

  // Image Export
  const handleExportImage = async () => {
    try {
      setExportLoading(true);
      const userInfo = getUserInfo();
      const dateRange = getDateRange();

      // Generate chart-based PDF instead of screenshot
      await chartExportService.generateChartPDF(
        selectedReportType,
        userInfo.username || userInfo.name || 'Officer',
        { startDate: dateRange.startDate, endDate: dateRange.endDate }
      );

      setShowExportDialog(false);
    } catch (error) {
      console.error('Chart export error:', error);
      setError('Failed to generate chart report');
      setTimeout(() => setError(null), 3000);
    } finally {
      setExportLoading(false);
    }
  };

  useEffect(() => {
    if (!authService.isAuthenticated()) {
      authService.logout();
      navigate('/login');
      return;
    }
    fetchReportData();
  }, [selectedReportType, selectedTimeRange, customDateRange.startDate, customDateRange.endDate]);

  const handleRefresh = () => {
    fetchReportData();
  };

  const handleTimeRangeChange = (range) => {
    setSelectedTimeRange(range);
    if (range !== 'custom') {
      setCustomDateRange({ startDate: '', endDate: '' });
    }
  };

  const hasData = () => {
    if (selectedReportType === 'customers') return customersReport.data && customersReport.data.length > 0;
    if (selectedReportType === 'transactions') return transactionsReport.data && transactionsReport.data.length > 0;
    if (selectedReportType === 'promises') return promisesReport.data && promisesReport.data.length > 0;
    return false;
  };

  if (loading && !hasData()) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-ncb-text">Loading report data...</p>
        </div>
      </div>
    );
  }

  return (
    <div ref={reportRef} className="px-6 py-4 space-y-5 bg-white">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-ncb-heading">Reports</h1>
          <p className="text-xs text-ncb-text mt-0.5">
            {isSupervisor || isAdmin
              ? 'Generate comprehensive reports across your portfolio'
              : 'Generate your performance reports'}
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
            onClick={() => setShowExportDialog(true)}
            disabled={loading || !hasData()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-ncb-blue rounded-md hover:bg-ncb-blue-light transition-colors disabled:opacity-50"
          >
            <Download size={14} />
            Export
          </button>
        </div>
      </div>

      {/* Report Type Selector */}
      <div className="flex gap-3">
        {[
          { id: 'customers', label: 'Customers Report', icon: Users },
          { id: 'transactions', label: 'Transactions Report', icon: Receipt },
          { id: 'promises', label: 'Promises Report', icon: Calendar }
        ].map((type) => {
          const Icon = type.icon;
          return (
            <button
              key={type.id}
              onClick={() => setSelectedReportType(type.id)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md transition-all duration-200 ${selectedReportType === type.id
                ? 'bg-ncb-blue text-white shadow-sm'
                : 'bg-white text-ncb-text border border-gray-300 hover:bg-gray-50'
                }`}
            >
              <Icon size={14} />
              {type.label}
            </button>
          );
        })}
      </div>

      {/* Time Range Filter */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-3">
          <div className="flex flex-wrap items-center gap-3">
            {[
              { id: 'today', label: 'Today', icon: Calendar },
              { id: 'week', label: 'This Week', icon: Calendar },
              { id: 'month', label: 'This Month', icon: Calendar },
              { id: 'custom', label: 'Custom', icon: Calendar }
            ].map((range) => {
              const Icon = range.icon;
              return (
                <button
                  key={range.id}
                  onClick={() => handleTimeRangeChange(range.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-all duration-200 ${selectedTimeRange === range.id
                    ? 'bg-ncb-blue text-white'
                    : 'bg-gray-100 text-ncb-text hover:bg-gray-200'
                    }`}
                >
                  <Icon size={12} />
                  {range.label}
                </button>
              );
            })}
          </div>

          {selectedTimeRange === 'custom' && (
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-200">
              <input
                type="date"
                value={customDateRange.startDate}
                onChange={(e) => setCustomDateRange(prev => ({ ...prev, startDate: e.target.value }))}
                className="px-3 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
              />
              <span className="text-xs text-ncb-text">to</span>
              <input
                type="date"
                value={customDateRange.endDate}
                onChange={(e) => setCustomDateRange(prev => ({ ...prev, endDate: e.target.value }))}
                className="px-3 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
              />
            </div>
          )}
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-2 px-3 py-2 bg-error/10 border border-error/20 rounded-lg text-error text-xs">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* Stats Cards - Customers */}
      {selectedReportType === 'customers' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Total Customers</p>
                  <p className="text-base font-bold text-ncb-heading mt-0.5">{formatNumber(customersReport.summary.totalCustomers)}</p>
                </div>
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-ncb-heading to-ncb-heading-dark">
                  <Users size={14} className="text-white" />
                </div>
              </div>
              <p className="text-[8px] text-ncb-text">Active: {formatNumber(customersReport.summary.activeCustomers)} | In Arrears: {formatNumber(customersReport.summary.inArrears)}</p>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Loan Portfolio</p>
                  <p className="text-base font-bold text-ncb-heading mt-0.5">{formatCurrency(customersReport.summary.totalLoanPortfolio)}</p>
                </div>
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-ncb-heading to-ncb-heading-dark">
                  <DollarSign size={14} className="text-white" />
                </div>
              </div>
              <p className="text-[8px] text-ncb-text">Avg: {formatCurrency(customersReport.summary.totalLoanPortfolio / (customersReport.summary.totalCustomers || 1))}</p>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Total Arrears</p>
                  <p className="text-base font-bold text-ncb-heading mt-0.5">{formatCurrency(customersReport.summary.totalArrears)}</p>
                </div>
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-ncb-heading to-ncb-heading-dark">
                  <AlertCircle size={14} className="text-white" />
                </div>
              </div>
              <p className="text-[8px] text-ncb-text">{((customersReport.summary.totalArrears / customersReport.summary.totalLoanPortfolio) * 100 || 0).toFixed(1)}% of portfolio</p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards - Transactions */}
      {selectedReportType === 'transactions' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Total Transactions</p>
                  <p className="text-base font-bold text-ncb-heading mt-0.5">{formatNumber(transactionsReport.summary.totalTransactions)}</p>
                </div>
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-ncb-heading to-ncb-heading-dark">
                  <Receipt size={14} className="text-white" />
                </div>
              </div>
              <p className="text-[8px] text-ncb-text">Success: {formatNumber(transactionsReport.summary.successfulCount)} | Failed: {formatNumber(transactionsReport.summary.failedCount)}</p>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Total Amount</p>
                  <p className="text-base font-bold text-ncb-heading mt-0.5">{formatCurrency(transactionsReport.summary.totalAmount)}</p>
                </div>
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-ncb-heading to-ncb-heading-dark">
                  <DollarSign size={14} className="text-white" />
                </div>
              </div>
              <p className="text-[8px] text-ncb-text">Avg: {formatCurrency(transactionsReport.summary.averageAmount)}</p>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Success Rate</p>
                  <p className="text-base font-bold text-ncb-heading mt-0.5">{((transactionsReport.summary.successfulCount / transactionsReport.summary.totalTransactions) * 100 || 0).toFixed(1)}%</p>
                </div>
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-ncb-heading to-ncb-heading-dark">
                  <TrendingUp size={14} className="text-white" />
                </div>
              </div>
              <p className="text-[8px] text-ncb-text">Pending: {formatNumber(transactionsReport.summary.pendingCount)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards - Promises */}
      {selectedReportType === 'promises' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Total Promises</p>
                  <p className="text-base font-bold text-ncb-heading mt-0.5">{formatNumber(promisesReport.summary.totalPromises)}</p>
                </div>
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-ncb-heading to-ncb-heading-dark">
                  <Calendar size={14} className="text-white" />
                </div>
              </div>
              <p className="text-[8px] text-ncb-text">Amount: {formatCurrency(promisesReport.summary.totalAmount)}</p>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Fulfillment Rate</p>
                  <p className="text-base font-bold text-ncb-heading mt-0.5">{promisesReport.summary.fulfillmentRate?.toFixed(1) || 0}%</p>
                </div>
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-ncb-heading to-ncb-heading-dark">
                  <CheckCircle size={14} className="text-white" />
                </div>
              </div>
              <p className="text-[8px] text-ncb-text">Fulfilled: {formatNumber(promisesReport.summary.fulfilledCount)} | Broken: {formatNumber(promisesReport.summary.brokenCount)}</p>
            </div>
          </div>
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
            <div className="p-3">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <p className="text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Pending Promises</p>
                  <p className="text-base font-bold text-ncb-heading mt-0.5">{formatNumber(promisesReport.summary.pendingCount)}</p>
                </div>
                <div className="p-1.5 rounded-lg bg-gradient-to-r from-ncb-heading to-ncb-heading-dark">
                  <Clock size={14} className="text-white" />
                </div>
              </div>
              <p className="text-[8px] text-ncb-text">Amount: {formatCurrency(promisesReport.summary.totalAmount * (promisesReport.summary.pendingCount / promisesReport.summary.totalPromises || 0))}</p>
            </div>
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-4 py-2 border-b border-gray-200 bg-gray-50">
          <h3 className="text-xs font-semibold text-ncb-heading">
            {selectedReportType === 'customers' && `Customers Report (${customersReport.data?.length || 0})`}
            {selectedReportType === 'transactions' && `Transactions Report (${transactionsReport.data?.length || 0})`}
            {selectedReportType === 'promises' && `Promises Report (${promisesReport.data?.length || 0})`}
          </h3>
        </div>

        {!hasData() ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-50 flex items-center justify-center">
              <FileText size={24} className="text-ncb-text" />
            </div>
            <p className="text-xs font-medium text-ncb-heading mb-1">No Data Found</p>
            <p className="text-[10px] text-ncb-text">
              No records available for the selected time period.
              {selectedTimeRange === 'custom' && ' Try adjusting your date range.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* Customers Table */}
            {selectedReportType === 'customers' && (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Customer Name</th>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Phone Number</th>
                    <th className="px-3 py-2 text-right text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Loan Balance</th>
                    <th className="px-3 py-2 text-right text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Arrears</th>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Last Payment</th>
                    <th className="px-3 py-2 text-center text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {customersReport.data?.map((customer) => (
                    <tr key={customer.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-3 py-2">
                        <p className="text-[10px] font-medium text-ncb-heading">{customer.name}</p>
                        <p className="text-[8px] text-ncb-text">{customer.loanType || 'Standard Loan'}</p>
                      </td>
                      <td className="px-3 py-2 text-[10px] text-ncb-text">{customer.phoneNumber}</td>
                      <td className="px-3 py-2 text-right text-[10px] font-semibold text-ncb-heading">{formatCurrency(customer.loanBalance)}</td>
                      <td className="px-3 py-2 text-right text-[10px] font-semibold text-red-600">{formatCurrency(customer.arrears)}</td>
                      <td className="px-3 py-2 text-[10px] text-ncb-text">{customer.lastPaymentDate ? formatDateDMY(customer.lastPaymentDate) : 'No payments'}</td>
                      <td className="px-3 py-2 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-[8px] font-medium ${customer.isActive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                          {customer.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {/* Transactions Table */}
            {selectedReportType === 'transactions' && (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Transaction ID</th>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Customer</th>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Phone</th>
                    <th className="px-3 py-2 text-right text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Amount</th>
                    <th className="px-3 py-2 text-center text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Status</th>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {transactionsReport.data?.map((transaction) => {
                    const statusConfig = getStatusConfig(transaction.status);
                    const StatusIcon = statusConfig.icon;
                    const { date, time } = formatDateTimeDMY(transaction.createdAt);
                    return (
                      <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-3 py-2 text-[10px] font-mono text-ncb-text">{transaction.transactionId}</td>
                        <td className="px-3 py-2 text-[10px] font-medium text-ncb-heading">{transaction.customerName}</td>
                        <td className="px-3 py-2 text-[10px] text-ncb-text">{transaction.phoneNumber}</td>
                        <td className="px-3 py-2 text-right text-[10px] font-semibold text-ncb-heading">{formatCurrency(transaction.amount)}</td>
                        <td className="px-3 py-2 text-center">
                          <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] font-medium ${statusConfig.bg} ${statusConfig.color} border ${statusConfig.border}`}>
                            <StatusIcon size={8} />
                            {transaction.status}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-[10px] text-ncb-text">{date} {time}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            {/* Promises Table */}
            {selectedReportType === 'promises' && (
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Customer</th>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Phone</th>
                    <th className="px-3 py-2 text-right text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Amount</th>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Promise Date</th>
                    <th className="px-3 py-2 text-center text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Status</th>
                    <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Created By</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {promisesReport.data?.map((promise) => {
                    const statusConfig = getStatusConfig(promise.status);
                    const StatusIcon = statusConfig.icon;
                    const { date, time } = formatDateTimeDMY(promise.promiseDate);
                    return (
                      <tr key={promise.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-3 py-2 text-[10px] font-medium text-ncb-heading">{promise.customerName}</td>
                        <td className="px-3 py-2 text-[10px] text-ncb-text">{promise.phoneNumber}</td>
                        <td className="px-3 py-2 text-right text-[10px] font-semibold text-ncb-heading">{formatCurrency(promise.promiseAmount)}</td>
                        <td className="px-3 py-2 text-[10px] text-ncb-text">{date} {time}</td>
                        <td className="px-3 py-2 text-center">
                          <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] font-medium ${statusConfig.bg} ${statusConfig.color} border ${statusConfig.border}`}>
                            <StatusIcon size={8} />
                            {promise.status}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-[10px] text-ncb-text">{promise.createdByName}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        )}
      </div>

      {/* Export Dialog */}
      {showExportDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowExportDialog(false)}>
          <div className="bg-white rounded-lg max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-ncb-heading">Export Report</h3>
              <button onClick={() => setShowExportDialog(false)} className="p-1 rounded hover:bg-gray-100 transition-colors">
                <X size={16} className="text-ncb-text" />
              </button>
            </div>
            <div className="p-4">
              <p className="text-[10px] text-ncb-text mb-3">Choose export format:</p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={handleExportExcel}
                  disabled={exportLoading}
                  className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
                >
                  <FileSpreadsheet size={14} />
                  Excel (.xlsx)
                </button>
                <button
                  onClick={handleExportPDF}
                  disabled={exportLoading}
                  className="flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-red-600 rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  <FileText size={14} />
                  PDF (.pdf)
                </button>
              </div>
              {exportLoading && (
                <div className="mt-3 text-center">
                  <div className="w-4 h-4 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin mx-auto mb-1"></div>
                  <p className="text-[8px] text-ncb-text">Generating export...</p>
                </div>
              )}
            </div>
            <div className="px-4 py-2 border-t border-gray-200">
              <button
                onClick={() => setShowExportDialog(false)}
                disabled={exportLoading}
                className="w-full px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportsPage;