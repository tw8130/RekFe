// src/pages/TransactionsPage.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RefreshCw,
  Download,
  Receipt,
  Wallet,
  CheckCircle,
  XCircle,
  Clock,
  Hourglass,
  Search,
  User,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  TrendingUp,
  DollarSign
} from 'lucide-react';
import authService from '../services/auth.service';
import { authAxios } from '../services/api';

const TransactionsPage = () => {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [exportLoading, setExportLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [error, setError] = useState(null);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [customerDetails, setCustomerDetails] = useState(null);

  const [userRole, setUserRole] = useState('officer');
  const [isSupervisor, setIsSupervisor] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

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

  const fetchTransactions = async () => {
    try {
      setLoading(true);
      setError(null);

      const userInfo = getUserInfo();

      let response;
      let transactionsData = [];

      if (userInfo.role === 'officer') {
        response = await authAxios.get('/transactions/my-transactions?limit=100');
        const resData = response.data;

        if (resData.data && Array.isArray(resData.data)) {
          transactionsData = resData.data;
        } else if (resData.data?.transactions && Array.isArray(resData.data.transactions)) {
          transactionsData = resData.data.transactions;
        } else if (Array.isArray(resData)) {
          transactionsData = resData;
        } else if (resData.transactions && Array.isArray(resData.transactions)) {
          transactionsData = resData.transactions;
        } else {
          transactionsData = [];
        }
      } else {
        response = await authAxios.get('/transactions?limit=100');
        const resData = response.data;

        if (resData.data && Array.isArray(resData.data)) {
          transactionsData = resData.data;
        } else if (resData.data?.transactions && Array.isArray(resData.data.transactions)) {
          transactionsData = resData.data.transactions;
        } else if (Array.isArray(resData)) {
          transactionsData = resData;
        } else if (resData.transactions && Array.isArray(resData.transactions)) {
          transactionsData = resData.transactions;
        } else {
          transactionsData = [];
        }
      }

      const processedTransactions = transactionsData.map(transaction => {
        let customerName = 'Unknown Customer';
        let phoneNumber = 'N/A';

        if (transaction.customerId) {
          if (typeof transaction.customerId === 'object') {
            customerName = transaction.customerId.name || 'Unknown Customer';
            phoneNumber = transaction.customerId.phoneNumber || transaction.phoneNumber || 'N/A';
          } else {
            customerName = transaction.customerName || `Customer ${transaction.customerId}`;
            phoneNumber = transaction.phoneNumber || 'N/A';
          }
        } else if (transaction.customerName) {
          customerName = transaction.customerName;
          phoneNumber = transaction.phoneNumber || 'N/A';
        }

        return {
          ...transaction,
          displayCustomerName: customerName,
          displayPhoneNumber: phoneNumber,
          displayDate: transaction.createdAt,
          displayAmount: transaction.amount || 0,
          displayStatus: transaction.status || 'PENDING',
          displayTransactionId: transaction.transactionId || transaction._id
        };
      });

      setTransactions(processedTransactions);

      const totalAmount = processedTransactions.reduce((sum, t) => {
        const amount = parseFloat(t.displayAmount || 0);
        return sum + (isNaN(amount) ? 0 : amount);
      }, 0);

      const successful = processedTransactions.filter(t => t.displayStatus?.toUpperCase() === 'SUCCESS').length;
      const failed = processedTransactions.filter(t => t.displayStatus?.toUpperCase() === 'FAILED').length;
      const pending = processedTransactions.filter(t => t.displayStatus?.toUpperCase() === 'PENDING').length;
      const expired = processedTransactions.filter(t => t.displayStatus?.toUpperCase() === 'EXPIRED').length;
      const successRate = processedTransactions.length > 0 ? (successful / processedTransactions.length) * 100 : 0;

      setStats({
        totalTransactions: processedTransactions.length || 0,
        successfulTransactions: successful,
        failedTransactions: failed,
        pendingTransactions: pending,
        expiredTransactions: expired,
        totalAmount: totalAmount,
        averageTransaction: processedTransactions.length > 0 ? totalAmount / processedTransactions.length : 0,
        successRate: successRate
      });

    } catch (error) {
      console.error('Error fetching transactions:', error);
      if (error.response?.status === 401) {
        authService.logout();
        navigate('/login');
        return;
      }
      setError(error.response?.data?.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerDetails = async (customerId) => {
    if (!customerId) return null;
    try {
      const response = await authAxios.get(`/customers/${customerId}`);
      if (response.data.success) {
        return response.data.data?.customer || response.data.data;
      }
      return null;
    } catch (error) {
      console.error('Error fetching customer details:', error);
      return null;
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

    fetchTransactions();
  }, []);

  const filteredTransactions = transactions.filter(transaction => {
    const customerName = transaction.displayCustomerName || 'Unknown Customer';
    const phoneNumber = transaction.displayPhoneNumber || '';
    const transactionId = transaction.displayTransactionId || '';

    const matchesSearch = !searchTerm ||
      customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transactionId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      phoneNumber.includes(searchTerm);

    const matchesStatus = !statusFilter ||
      (transaction.displayStatus || '').toUpperCase() === statusFilter.toUpperCase();

    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredTransactions.length / rowsPerPage);
  const paginatedTransactions = filteredTransactions.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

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
    const statusUpper = status?.toUpperCase();
    switch (statusUpper) {
      case 'SUCCESS':
        return { icon: CheckCircle, label: 'Success', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' };
      case 'FAILED':
        return { icon: XCircle, label: 'Failed', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' };
      case 'PENDING':
        return { icon: Clock, label: 'Pending', color: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-200' };
      case 'EXPIRED':
        return { icon: Hourglass, label: 'Expired', color: 'text-gray-500', bg: 'bg-gray-50', border: 'border-gray-200' };
      default:
        return { icon: Clock, label: status || 'Unknown', color: 'text-gray-500', bg: 'bg-gray-50', border: 'border-gray-200' };
    }
  };

  const handleExportData = async () => {
    try {
      setExportLoading(true);
      const response = await authAxios.get('/transactions/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `transactions_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting data:', error);
      setError('Failed to export data');
      setTimeout(() => setError(null), 3000);
    } finally {
      setExportLoading(false);
    }
  };

  const handleTransactionClick = async (transaction) => {
    setSelectedTransaction(transaction);
    const customerId = transaction.customerId?._id || transaction.customerId;
    if (customerId && typeof customerId === 'number') {
      const details = await fetchCustomerDetails(customerId);
      setCustomerDetails(details);
    } else {
      setCustomerDetails(null);
    }
    setModalOpen(true);
  };

  const formatDateTime = (dateString) => {
    if (!dateString) return { date: 'N/A', time: '', full: 'N/A' };
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return { date: 'N/A', time: '', full: 'N/A' };
      const localDate = new Date(date.getTime() + (3 * 60 * 60 * 1000));
      const day = String(localDate.getDate()).padStart(2, '0');
      const month = String(localDate.getMonth() + 1).padStart(2, '0');
      const year = String(localDate.getFullYear()).slice(-2);
      const hours = String(localDate.getHours()).padStart(2, '0');
      const minutes = String(localDate.getMinutes()).padStart(2, '0');
      const dateDisplay = `${day}/${month}/${year}`;
      const timeDisplay = `${hours}:${minutes}`;
      return { date: dateDisplay, time: timeDisplay, full: `${dateDisplay} ${timeDisplay}` };
    } catch { return { date: 'N/A', time: '', full: 'N/A' }; }
  };

  const handleRefresh = () => {
    fetchTransactions();
    setSearchTerm('');
    setStatusFilter('');
    setCurrentPage(1);
  };

  const isOfficer = !isSupervisor && !isAdmin;

  // Officer Style Stats Cards (Large gradient cards with p-4 padding)
  const officerStatCards = [
    {
      title: "My Collections",
      value: formatCurrency(stats?.totalAmount || 0),
      icon: DollarSign,
      color: "from-ncb-heading to-ncb-heading-dark"
    },
    {
      title: "Successful",
      value: stats?.successfulTransactions || 0,
      icon: CheckCircle,
      color: "from-ncb-heading to-ncb-heading-dark"
    },
    {
      title: "Pending",
      value: stats?.pendingTransactions || 0,
      icon: Clock,
      color: "from-ncb-heading to-ncb-heading-dark"
    },
    {
      title: "Total Transactions",
      value: stats?.totalTransactions || 0,
      icon: Receipt,
      color: "from-ncb-heading to-ncb-heading-dark"
    }
  ];

  // Supervisor Style Stats Cards (Compact colored cards with p-3 padding)
  const supervisorStatCards = [
    {
      title: "Total Collections",
      value: formatCurrency(stats?.totalAmount || 0),
      icon: DollarSign,
      color: "bg-purple-500"
    },
    {
      title: "Successful",
      value: stats?.successfulTransactions || 0,
      icon: CheckCircle,
      color: "bg-green-500"
    },
    {
      title: "Pending",
      value: stats?.pendingTransactions || 0,
      icon: Clock,
      color: "bg-yellow-500"
    },
    {
      title: "Total Transactions",
      value: stats?.totalTransactions || 0,
      icon: Receipt,
      color: "bg-ncb-heading"
    }
  ];

  const statCards = isOfficer ? officerStatCards : supervisorStatCards;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-ncb-text">Loading transactions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={isOfficer ? "px-3 py-1 space-y-3" : "px-4 py-5 space-y-5 bg-gray-50 min-h-screen"}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className={isOfficer ? "text-base font-bold mb-2 text-ncb-heading" : "text-xl font-bold text-ncb-heading"}>
            {isSupervisor || isAdmin ? 'Transaction Management' : 'My Transactions'}
          </h1>
          <p className="text-xs text-ncb-text mt-0.5">
            {isSupervisor || isAdmin
              ? 'Monitor all payment activities across the system'
              : 'Track your initiated payment transactions'}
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
            onClick={handleExportData}
            disabled={exportLoading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-ncb-blue rounded-md hover:bg-ncb-blue-light transition-colors"
          >
            <Download size={14} />
            {exportLoading ? 'Exporting...' : 'Export'}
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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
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

      {/* Search and Filter */}
      <div className="flex gap-3">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ncb-text" />
          <input
            type="text"
            placeholder={isSupervisor || isAdmin
              ? "Search by customer, phone, or transaction ID..."
              : "Search your transactions..."}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-3 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setCurrentPage(1);
          }}
          className="px-3 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
        >
          <option value="">All Status</option>
          <option value="SUCCESS">Success</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="EXPIRED">Expired</option>
        </select>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-xs">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* Transactions Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-50 flex items-center justify-center">
              <Receipt size={24} className="text-ncb-text" />
            </div>
            <p className="text-xs font-medium text-ncb-heading mb-1">No Transactions Found</p>
            <p className="text-[10px] text-ncb-text">
              {searchTerm || statusFilter
                ? 'Try adjusting your search or filter criteria'
                : 'No transactions have been recorded yet'}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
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
                  {paginatedTransactions.map((transaction, idx) => {
                    const statusConfig = getStatusConfig(transaction.displayStatus);
                    const StatusIcon = statusConfig.icon;
                    const { date } = formatDateTime(transaction.displayDate);
                    
                    return (
                      <tr
                        key={transaction._id || transaction.displayTransactionId || idx}
                        onClick={() => handleTransactionClick(transaction)}
                        className="hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        <td className="px-3 py-2">
                          <span className="text-[10px] font-mono text-ncb-text">
                            {transaction.displayTransactionId || 'N/A'}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <span className="text-[10px] font-medium text-ncb-heading">
                            {transaction.displayCustomerName}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <span className="text-[10px] text-ncb-text">
                            {transaction.displayPhoneNumber}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-right">
                          <span className="text-[10px] font-semibold text-ncb-heading">
                            {formatCurrency(transaction.displayAmount)}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] font-medium ${statusConfig.bg} ${statusConfig.color} border ${statusConfig.border}`}>
                            <StatusIcon size={8} />
                            {statusConfig.label}
                          </span>
                        </td>
                        <td className="px-3 py-2">
                          <span className="text-[10px] text-ncb-text">{date}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {filteredTransactions.length > 0 && (
              <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                <div className="text-[10px] text-ncb-text">
                  Showing {((currentPage - 1) * rowsPerPage) + 1} to {Math.min(currentPage * rowsPerPage, filteredTransactions.length)} of {filteredTransactions.length}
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
          </>
        )}
      </div>

      {/* Transaction Details Modal */}
      {modalOpen && selectedTransaction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setModalOpen(false)}>
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-ncb-heading">Transaction Details</h3>
                <p className="text-[10px] text-ncb-text font-mono">{selectedTransaction.displayTransactionId}</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="p-1 rounded hover:bg-gray-100 transition-colors">
                <XCircle size={18} className="text-ncb-text" />
              </button>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <User size={14} className="text-ncb-heading" />
                    <h4 className="text-xs font-semibold text-ncb-heading">Customer Information</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-[10px] text-ncb-text">Name</span>
                      <span className="text-[11px] font-medium text-ncb-heading">{selectedTransaction.displayCustomerName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[10px] text-ncb-text">Phone</span>
                      <span className="text-[11px] text-ncb-heading">{selectedTransaction.displayPhoneNumber}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <CreditCard size={14} className="text-ncb-heading" />
                    <h4 className="text-xs font-semibold text-ncb-heading">Transaction Status</h4>
                  </div>
                  {(() => {
                    const statusConfig = getStatusConfig(selectedTransaction.displayStatus);
                    const StatusIcon = statusConfig.icon;
                    return (
                      <div className={`flex items-center gap-2 p-2 rounded-lg ${statusConfig.bg} border ${statusConfig.border}`}>
                        <StatusIcon size={16} className={statusConfig.color} />
                        <div>
                          <p className={`text-xs font-semibold ${statusConfig.color}`}>{statusConfig.label}</p>
                          <p className="text-[9px] text-ncb-text">
                            {selectedTransaction.displayStatus?.toUpperCase() === 'SUCCESS'
                              ? 'Payment successfully processed'
                              : selectedTransaction.displayStatus?.toUpperCase() === 'PENDING'
                                ? 'Payment is being processed'
                                : 'Transaction not completed'}
                          </p>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 md:col-span-2">
                  <div className="flex items-center gap-2 mb-2">
                    <Receipt size={14} className="text-ncb-heading" />
                    <h4 className="text-xs font-semibold text-ncb-heading">Transaction Details</h4>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex justify-between">
                      <span className="text-[10px] text-ncb-text">Amount</span>
                      <span className="text-sm font-bold text-ncb-heading">{formatCurrency(selectedTransaction.displayAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[10px] text-ncb-text">Date & Time</span>
                      <span className="text-[11px] text-ncb-heading">{formatDateTime(selectedTransaction.displayDate).full}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[10px] text-ncb-text">Initiated By</span>
                      <span className="text-[11px] text-ncb-heading">{selectedTransaction.initiatedBy || 'Agent'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="sticky bottom-0 bg-white border-t border-gray-200 px-4 py-3">
              <button onClick={() => setModalOpen(false)} className="w-full px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionsPage;