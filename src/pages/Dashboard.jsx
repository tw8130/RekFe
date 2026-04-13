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
  Calendar
} from "lucide-react";
import authService from "../services/auth.service";
import { authAxios } from "../services/api";

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalLoanPortfolio: 0,
    totalAmountCollected: 0,
    totalArrears: 0,
    activeCustomers: 0,
    pendingPromises: 0
  });
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  const getUserRole = () => {
    try {
      const user = authService.getCurrentUser();
      if (user && user.role) {
        return user.role;
      }
    } catch (error) {
      console.error('Error getting user role:', error);
    }
    return 'officer';
  };

  const getCurrentUserId = () => {
    try {
      const user = authService.getCurrentUser();
      if (user && (user.id || user._id)) {
        return user.id || user._id;
      }
    } catch (error) {
      console.error('Error getting user ID:', error);
    }
    return null;
  };

  const getCurrentUser = () => {
    const user = authService.getCurrentUser();
    return user;
  };

  const getFirstName = (user) => {
    if (!user) return 'User';
    if (user.firstName) return user.firstName;
    if (user.first_name) return user.first_name;
    if (user.firstname) return user.firstname;
    if (user.name) return user.name.split(' ')[0];
    if (user.username) return user.username;
    return 'User';
  };

  const fetchRecentTransactions = async () => {
    try {
      const role = getUserRole();
      const userId = getCurrentUserId();

      let transactionsData = [];

      if (role === 'officer') {
        try {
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
        } catch (officerError) {
          console.warn('⚠️ Officer endpoint failed:', officerError.message);
          try {
            const allResponse = await authAxios.get('/transactions?limit=100');
            let allTransactions = [];

            if (allResponse.data.data && Array.isArray(allResponse.data.data)) {
              allTransactions = allResponse.data.data;
            } else if (allResponse.data.data?.transactions) {
              allTransactions = allResponse.data.data.transactions;
            } else if (Array.isArray(allResponse.data)) {
              allTransactions = allResponse.data;
            } else if (allResponse.data.transactions) {
              allTransactions = allResponse.data.transactions;
            }

            transactionsData = allTransactions.filter(transaction => {
              const initiatedBy = transaction.initiatedByUserId ||
                transaction.createdBy ||
                transaction.officerId ||
                transaction.userId;

              if (typeof initiatedBy === 'object') {
                return initiatedBy._id === userId || initiatedBy.id === userId;
              }

              return initiatedBy === userId ||
                initiatedBy === currentUser?.id ||
                initiatedBy === currentUser?.username;
            });
          } catch (fallbackError) {
            console.error('❌ All transaction fetch methods failed:', fallbackError);
            return;
          }
        }
      } else {
        try {
          const response = await authAxios.get('/transactions?limit=10');
          if (response.data.data && Array.isArray(response.data.data)) {
            transactionsData = response.data.data;
          } else if (response.data.data?.transactions) {
            transactionsData = response.data.data.transactions;
          } else if (Array.isArray(response.data)) {
            transactionsData = response.data;
          } else if (response.data.transactions) {
            transactionsData = response.data.transactions;
          }
        } catch (error) {
          console.error('❌ Admin transaction fetch failed:', error);
          return;
        }
      }

      transactionsData.sort((a, b) => {
        const dateA = new Date(a.createdAt || a.date || a.processedAt || 0);
        const dateB = new Date(b.createdAt || b.date || b.processedAt || 0);
        return dateB - dateA;
      });

      setRecentTransactions(transactionsData.slice(0, 10));

    } catch (transError) {
      console.error('❌ Recent transactions error:', transError);
      setRecentTransactions([]);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const user = getCurrentUser();
      setCurrentUser(user);

      if (user?.role) {
        setUserRole(user.role);
      } else {
        const role = getUserRole();
        setUserRole(role);
      }

      if (userRole === 'officer' || (user && user.role === 'officer')) {
        await fetchOfficerDashboardData(user);
      } else {
        await fetchGeneralDashboardData();
      }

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

  const fetchOfficerDashboardData = async (user) => {
    try {
      let customersData = [];
      try {
        const customersRes = await authAxios.get(`/customers/assigned-to-me`);
        if (customersRes.data.success) {
          customersData = customersRes.data.data?.items ||
            customersRes.data.data?.customers ||
            customersRes.data.customers || [];
        }
      } catch (customerError) {
        console.warn('⚠️ Could not fetch assigned customers:', customerError.message);
        try {
          const allCustomersRes = await authAxios.get("/customers?limit=1000");
          const allCustomers = allCustomersRes.data.data?.items ||
            allCustomersRes.data.data?.customers ||
            allCustomersRes.data.customers || [];
          customersData = allCustomers.filter(customer =>
            customer.assignedToUserId === user?.id ||
            customer.assignedTo === user?.username ||
            customer.assignedTo === user?.id
          );
        } catch (fallbackError) {
          console.error('❌ Fallback customer fetch also failed:', fallbackError.message);
        }
      }

      const totalCustomers = customersData.length;
      const totalLoanPortfolio = customersData.reduce((sum, customer) =>
        sum + parseFloat(customer.loanBalance || 0), 0);
      const totalArrears = customersData.reduce((sum, customer) =>
        sum + parseFloat(customer.arrears || 0), 0);
      const activeCustomers = customersData.filter(c =>
        parseFloat(c.arrears || 0) > 0).length;

      let collectionsData = [];
      let totalAmountCollected = 0;

      try {
        const collectionsRes = await authAxios.get(`/transactions/my-collections`);
        if (collectionsRes.data.success) {
          collectionsData = collectionsRes.data.data || [];
        }
      } catch (collectionError) {
        console.warn('⚠️ Could not fetch collections:', collectionError.message);
      }

      const successfulTransactions = collectionsData.filter(
        transaction => transaction.status?.toUpperCase() === 'SUCCESS'
      );
      totalAmountCollected = successfulTransactions.reduce(
        (sum, transaction) => sum + parseFloat(transaction.amount || 0), 0
      );

      let promisesData = [];
      let pendingPromises = 0;

      try {
        const promisesRes = await authAxios.get(`/promises/my-promises`);
        if (promisesRes.data.success) {
          promisesData = promisesRes.data.data || [];
          pendingPromises = promisesData.filter(p =>
            p.status === 'pending' || p.status === 'PENDING').length;
        }
      } catch (promiseError) {
        console.warn('⚠️ Could not fetch promises:', promiseError.message);
      }

      setStats({
        totalCustomers,
        totalLoanPortfolio,
        totalAmountCollected,
        totalArrears,
        activeCustomers,
        pendingPromises
      });

      await fetchRecentTransactions();

    } catch (error) {
      console.error('❌ Officer dashboard data fetch failed:', error);
      await fallbackOfficerData();
    }
  };

  const fallbackOfficerData = async () => {
    try {
      let totalCustomers = 0;
      let totalLoanPortfolio = 0;
      let totalArrears = 0;
      let activeCustomers = 0;

      try {
        const statsRes = await authAxios.get("/customers/dashboard/stats");
        const statsData = statsRes.data.data?.stats || {};

        totalCustomers = statsData.totalCustomers || 0;
        totalLoanPortfolio = statsData.totalLoanPortfolio || 0;
        totalArrears = statsData.totalArrears || 0;
        activeCustomers = statsData.activeCustomers || 0;
      } catch (statsError) {
        console.warn('⚠️ Could not fetch stats:', statsError.message);
      }

      setStats({
        totalCustomers,
        totalLoanPortfolio,
        totalAmountCollected: 0,
        totalArrears,
        activeCustomers,
        pendingPromises: 0
      });

      await fetchRecentTransactions();

    } catch (error) {
      console.error('❌ Fallback also failed:', error);
      setStats({
        totalCustomers: 0,
        totalLoanPortfolio: 0,
        totalAmountCollected: 0,
        totalArrears: 0,
        activeCustomers: 0,
        pendingPromises: 0
      });
      setRecentTransactions([]);
    }
  };

  const fetchGeneralDashboardData = async () => {
    try {
      const statsRes = await authAxios.get("/customers/dashboard/stats");
      const statsData = statsRes.data.data?.stats || {};

      setStats({
        totalCustomers: statsData.totalCustomers || 0,
        totalLoanPortfolio: statsData.totalLoanPortfolio || 0,
        totalAmountCollected: statsData.totalCollections || 0,
        totalArrears: statsData.totalArrears || 0,
        activeCustomers: statsData.activeCustomers || 0,
        pendingPromises: statsData.pendingPromises || 0
      });

      await fetchRecentTransactions();

    } catch (error) {
      console.warn('⚠️ General dashboard fetch failed:', error.message);
      await fallbackGeneralData();
    }
  };

  const fallbackGeneralData = async () => {
    try {
      const [customersRes, transactionsRes] = await Promise.all([
        authAxios.get("/customers?limit=1").catch(() => ({ data: { data: { customers: [] } } })),
        authAxios.get("/transactions?limit=10").catch(() => ({ data: { data: [] } }))
      ]);

      const customers = customersRes.data.data?.customers || [];
      const transactions = transactionsRes.data.data || transactionsRes.data || [];

      setStats({
        totalCustomers: customers.length,
        totalLoanPortfolio: 0,
        totalAmountCollected: 0,
        totalArrears: 0,
        activeCustomers: 0,
        pendingPromises: 0
      });

      setRecentTransactions(transactions.slice(0, 10));

    } catch (error) {
      console.error('❌ General fallback failed:', error);
      setStats({
        totalCustomers: 0,
        totalLoanPortfolio: 0,
        totalAmountCollected: 0,
        totalArrears: 0,
        activeCustomers: 0,
        pendingPromises: 0
      });
      setRecentTransactions([]);
    }
  };

  useEffect(() => {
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
        return { icon: CheckCircle, color: 'text-success', bg: 'bg-success/10' };
      case 'FAILED':
        return { icon: XCircle, color: 'text-error', bg: 'bg-error/10' };
      case 'PENDING':
        return { icon: Clock, color: 'text-warning', bg: 'bg-warning/10' };
      default:
        return { icon: Clock, color: 'text-ncb-text', bg: 'bg-gray-50' };
    }
  };

  const statCards = [
    {
      title: userRole === 'officer' ? "My Portfolio" : "Total Portfolio",
      value: formatAmount(stats.totalLoanPortfolio),
      icon: Wallet,
      color: "from-ncb-heading to-ncb-heading-dark"
    },
    {
      title: userRole === 'officer' ? "My Collections" : "Total Collections",
      value: formatAmount(stats.totalAmountCollected),
      icon: TrendingUp,
      color: "from-ncb-heading to-ncb-heading-dark"
    },
    {
      title: userRole === 'officer' ? "Active Arrears" : "Total Arrears",
      value: formatAmount(stats.totalArrears),
      icon: AlertCircle,
      color: "from-ncb-heading to-ncb-heading-dark"
    },
    {
      title: "Active Customers",
      value: stats.activeCustomers,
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
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-error/10 flex items-center justify-center">
            <AlertCircle size={24} className="text-error" />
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
      {/* Welcome Header - Show only first name */}
      <div>
        <h1 className="text-base font-bold text-ncb-heading">
          Welcome back, {getFirstName(currentUser)}
        </h1>
        <p className="text-xs text-ncb-text mt-0.5">
          Here's what's happening with your collections today
        </p>
      </div>

      {/* Stats Grid */}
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

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Transactions - 2/3 width */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
            <div className="px-4 py-2 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
              <h3 className="text-xs font-semibold text-ncb-heading">
                {userRole === 'officer' ? 'My Recent Transactions' : 'Recent Transactions'}
              </h3>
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
                    {userRole === 'officer'
                      ? 'Process your first payment to see transactions here'
                      : 'No transactions have been recorded yet'}
                  </p>
                  {userRole === 'officer' && (
                    <button
                      onClick={() => navigate('/payments')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-ncb-blue rounded-md hover:bg-ncb-blue-light mt-3"
                    >
                      Process Payment
                    </button>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-gray-200 max-h-[320px] overflow-y-auto">
                  {recentTransactions.slice(0, 5).map((transaction, idx) => {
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