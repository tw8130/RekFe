// src/pages/Dashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  RefreshCw,
  Wallet,
  Users,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  Clock,
  ArrowRight,
  CreditCard,
  Receipt,
  Calendar,
  DollarSign
} from "lucide-react";
import authService from "../services/auth.service";
import { authAxios } from "../services/api";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalArrears: 0,
    totalAmountCollected: 0
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const getCurrentUser = () => {
    const user = authService.getCurrentUser();
    return user;
  };

  const getFirstName = (user) => {
    if (!user) return 'Officer';
    if (user.firstName) return user.firstName;
    if (user.first_name) return user.first_name;
    if (user.firstname) return user.firstname;
    if (user.name) return user.name.split(' ')[0];
    if (user.username) return user.username;
    return 'Officer';
  };

  // Fetch recent transactions - EXACT same logic as CustomerPage's fetchData for transactions
  const fetchRecentTransactions = async () => {
    try {
      let transactionsData = [];

      try {
        // Use the same endpoint as TransactionsPage for officers
        const response = await authAxios.get('/transactions/my-transactions?limit=10');
        
        if (response.data.data && response.data.data.transactions) {
          transactionsData = response.data.data.transactions;
        } else if (response.data.transactions) {
          transactionsData = response.data.transactions;
        } else if (Array.isArray(response.data.data)) {
          transactionsData = response.data.data;
        } else if (Array.isArray(response.data)) {
          transactionsData = response.data;
        }
      } catch (error) {
        console.warn('⚠️ Could not fetch transactions:', error.message);
        transactionsData = [];
      }

      transactionsData.sort((a, b) => {
        const dateA = new Date(a.createdAt || a.date || a.processedAt || 0);
        const dateB = new Date(b.createdAt || b.date || b.processedAt || 0);
        return dateB - dateA;
      });

      setRecentTransactions(transactionsData.slice(0, 5));

    } catch (transError) {
      console.error('❌ Recent transactions error:', transError);
      setRecentTransactions([]);
    }
  };

  // Fetch customer data - EXACT same logic as CustomerPage
  const fetchCustomersData = async () => {
    try {
      const response = await authAxios.get('/customers/assigned-to-me?include=assignedToUser');
      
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
      
      return customersData;
    } catch (error) {
      console.error('Error fetching customers:', error);
      return [];
    }
  };

  // Fetch collections data - EXACT same logic as TransactionsPage
  const fetchCollectionsData = async () => {
    try {
      const response = await authAxios.get('/transactions/my-collections');
      
      if (response.data.success) {
        return response.data.data || [];
      }
      return [];
    } catch (error) {
      console.warn('⚠️ Could not fetch collections:', error.message);
      return [];
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const user = getCurrentUser();
      setCurrentUser(user);

      // 1. Fetch customers data (same as CustomerPage)
      const customersData = await fetchCustomersData();
      
      // Calculate total customers and total arrears (same logic as CustomerPage)
      const totalCustomers = customersData.length;
      const totalArrears = customersData.reduce((sum, customer) => 
        sum + parseFloat(customer.arrears || 0), 0);

      // 2. Fetch collections data (same as TransactionsPage)
      const collectionsData = await fetchCollectionsData();
      
      // Calculate total amount collected (same logic as TransactionsPage)
      const totalAmountCollected = collectionsData
        .filter(transaction => transaction.status?.toUpperCase() === 'SUCCESS')
        .reduce((sum, transaction) => sum + parseFloat(transaction.amount || 0), 0);

      console.log('Dashboard Stats:', {
        totalCustomers,
        totalArrears,
        totalAmountCollected
      });

      setStats({
        totalCustomers,
        totalArrears,
        totalAmountCollected
      });

      // 3. Fetch recent transactions
      await fetchRecentTransactions();

    } catch (err) {
      console.error("❌ Dashboard error:", err);
      setError(err.response?.data?.message || "Failed to load dashboard data");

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
    fetchDashboardData();
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      const localDate = new Date(date.getTime() + (3 * 60 * 60 * 1000));
      const day = String(localDate.getDate()).padStart(2, '0');
      const month = String(localDate.getMonth() + 1).padStart(2, '0');
      const year = String(localDate.getFullYear()).slice(-2);
      const hours = String(localDate.getHours()).padStart(2, '0');
      const minutes = String(localDate.getMinutes()).padStart(2, '0');
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    } catch {
      return 'N/A';
    }
  };

  const formatAmount = (amount) => {
    const numAmount = Number(amount || 0);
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
        return { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' };
      case 'FAILED':
        return { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' };
      case 'PENDING':
        return { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' };
      default:
        return { icon: Clock, color: 'text-ncb-text', bg: 'bg-gray-50' };
    }
  };

  // Officer Style Stats Cards - 3 cards (same style as CustomerPage)
  const statCards = [
    {
      title: "Total Arrears",
      value: formatAmount(stats.totalArrears),
      icon: Wallet,
      color: "from-ncb-heading to-ncb-heading-dark"
    },
    {
      title: "Total Collections",
      value: formatAmount(stats.totalAmountCollected),
      icon: DollarSign,
      color: "from-ncb-heading to-ncb-heading-dark"
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: Users,
      color: "from-ncb-heading to-ncb-heading-dark"
    }
  ];

  const quickActions = [
    { label: "My Customers", icon: Users, path: "/customers", color: "text-ncb-heading" },
    { label: "Process Payment", icon: CreditCard, path: "/payments", color: "text-ncb-heading" },
    { label: "Transactions", icon: Receipt, path: "/transactions", color: "text-ncb-heading" },
    { label: "Promises", icon: Calendar, path: "/promises", color: "text-ncb-heading" }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="text-center">
          <div className="w-6 h-6 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-ncb-text">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="text-center max-w-md">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-red-100 flex items-center justify-center">
            <AlertCircle size={24} className="text-red-600" />
          </div>
          <h3 className="text-sm font-semibold text-ncb-heading mb-1">Error Loading Dashboard</h3>
          <p className="text-xs text-ncb-text mb-3">{error}</p>
          <button onClick={fetchDashboardData} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-ncb-blue rounded-md hover:bg-ncb-blue-light">
            <RefreshCw size={12} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 py-1 space-y-3">
      {/* Welcome Header */}
      <div>
        <h1 className="text-base font-bold text-ncb-heading">
          Welcome back, {getFirstName(currentUser)}
        </h1>
        <p className="text-xs text-ncb-text mt-0.5">
          Here's what's happening with your collections today
        </p>
      </div>

      {/* Stats Grid - 3 cards (same style as CustomerPage) */}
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Transactions - 2/3 width */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
            <div className="px-4 py-2 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-ncb-heading">My Recent Transactions</h3>
              <button
                onClick={() => navigate('/transactions')}
                className="text-[10px] text-ncb-blue hover:text-ncb-blue-light transition-colors flex items-center gap-1"
              >
                View All
                <ArrowRight size={10} />
              </button>
            </div>
            <div className="flex-1">
              {recentTransactions.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-10 h-10 mx-auto mb-2 rounded-full bg-gray-50 flex items-center justify-center">
                    <Receipt size={20} className="text-ncb-text" />
                  </div>
                  <p className="text-xs text-ncb-heading font-medium mb-1">No Transactions Yet</p>
                  <p className="text-[10px] text-ncb-text">
                    Process your first payment to see transactions here
                  </p>
                  <button
                    onClick={() => navigate('/payments')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-ncb-blue rounded-md hover:bg-ncb-blue-light mt-3"
                  >
                    Process Payment
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 max-h-[320px] overflow-y-auto">
                  {recentTransactions.map((transaction, idx) => {
                    const StatusIcon = getStatusConfig(transaction.status).icon;
                    const statusColor = getStatusConfig(transaction.status).color;
                    const statusBg = getStatusConfig(transaction.status).bg;

                    let customerName = 'Unknown Customer';
                    if (transaction.customerId?.name) customerName = transaction.customerId.name;
                    else if (transaction.customerName) customerName = transaction.customerName;

                    return (
                      <div
                        key={transaction._id || idx}
                        onClick={() => navigate(`/transactions/${transaction._id || transaction.id}`)}
                        className="py-2 px-4 hover:bg-gray-50 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="text-xs font-medium text-ncb-heading">{customerName}</p>
                            <p className="text-[10px] text-ncb-text mt-0.5">
                              {formatDate(transaction.createdAt)}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold text-ncb-heading">
                              {formatAmount(transaction.amount)}
                            </p>
                            <div className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full ${statusBg} mt-1`}>
                              <StatusIcon size={8} className={statusColor} />
                              <span className={`text-[9px] font-medium ${statusColor}`}>
                                {transaction.status || 'PENDING'}
                              </span>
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

        {/* Quick Actions - 1/3 width */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
            <div className="px-4 py-2 border-b border-gray-200 bg-gray-50">
              <h3 className="text-xs font-semibold text-ncb-heading">Quick Actions</h3>
            </div>
            <div className="p-3 flex-1">
              <div className="flex flex-col gap-2">
                {quickActions.map((action, idx) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={idx}
                      onClick={() => navigate(action.path)}
                      className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-200 hover:border-ncb-blue hover:shadow-sm transition-all duration-200 group w-full"
                    >
                      <div className={`p-1.5 rounded-lg bg-gray-50 group-hover:bg-ncb-blue/10 transition-colors`}>
                        <Icon size={16} className={action.color} />
                      </div>
                      <span className="text-xs font-medium text-ncb-heading flex-1 text-left">
                        {action.label}
                      </span>
                      <ArrowRight size={12} className="text-ncb-text group-hover:text-ncb-blue transition-colors" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;