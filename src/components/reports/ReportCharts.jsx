// components/reports/ReportCharts.jsx
import React, { useState, useEffect } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import { TrendingUp, DollarSign, Users, AlertCircle, Loader } from 'lucide-react';
import { authAxios } from '../../services/api';

const COLORS = ['#3AB3E5', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

const ReportCharts = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardStats();
  }, []);

  const fetchDashboardStats = async () => {
    try {
      setLoading(true);
      const response = await authAxios.get('/reports/dashboard-stats');
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      setError('Failed to load chart data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader size={32} className="animate-spin text-ncb-blue mx-auto mb-3" />
          <p className="text-xs text-ncb-text">Loading charts...</p>
        </div>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="text-center py-12">
        <AlertCircle size={32} className="mx-auto mb-3 text-red-500" />
        <p className="text-sm text-red-600">{error || 'No data available'}</p>
      </div>
    );
  }

  const weeklyData = stats.trends?.weekly?.map(item => ({
    date: new Date(item.date).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' }),
    amount: item.amount,
    count: item.count
  })) || [];

  const monthlyData = stats.trends?.monthly?.map(item => ({
    date: new Date(item.date).toLocaleDateString('en-KE', { month: 'short', day: 'numeric' }),
    amount: item.amount,
    count: item.count
  })) || [];

  const transactionStatusData = stats.distribution?.transactionStatus?.map(item => ({
    name: item.status,
    value: item.count
  })) || [];

  const promiseStatusData = stats.distribution?.promiseStatus?.map(item => ({
    name: item.status,
    value: item.count
  })) || [];

  const summaryCards = [
    {
      title: 'Total Customers',
      value: stats.summary?.totalCustomers || 0,
      icon: Users,
      color: 'from-ncb-heading to-ncb-heading-dark'
    },
    {
      title: 'Loan Portfolio',
      value: `KES ${(stats.summary?.totalLoanBalance || 0).toLocaleString()}`,
      icon: DollarSign,
      color: 'from-ncb-heading to-ncb-heading-dark'
    },
    {
      title: 'Total Arrears',
      value: `KES ${(stats.summary?.totalArrears || 0).toLocaleString()}`,
      icon: AlertCircle,
      color: 'from-ncb-heading to-ncb-heading-dark'
    },
    {
      title: 'Success Rate',
      value: `${(stats.summary?.successRate || 0).toFixed(1)}%`,
      icon: TrendingUp,
      color: 'from-ncb-heading to-ncb-heading-dark'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="bg-white rounded-lg border border-gray-200 shadow-sm">
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <p className="text-[10px] font-semibold text-ncb-text uppercase tracking-wider">
                      {card.title}
                    </p>
                    <p className="text-lg font-bold text-ncb-heading mt-1">
                      {card.value}
                    </p>
                  </div>
                  <div className={`p-2 rounded-lg bg-gradient-to-r ${card.color}`}>
                    <Icon size={18} className="text-white" />
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Transactions Chart */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <h3 className="text-sm font-semibold text-ncb-heading mb-4">Weekly Transaction Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
              <Tooltip />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="amount" stroke="#3AB3E5" name="Amount (KES)" strokeWidth={2} />
              <Line yAxisId="right" type="monotone" dataKey="count" stroke="#10B981" name="Transactions" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Monthly Transactions Chart */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <h3 className="text-sm font-semibold text-ncb-heading mb-4">Monthly Transaction Trends</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
              <Tooltip />
              <Legend />
              <Bar yAxisId="left" dataKey="amount" fill="#3AB3E5" name="Amount (KES)" />
              <Bar yAxisId="right" dataKey="count" fill="#10B981" name="Transactions" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Transaction Status Distribution */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <h3 className="text-sm font-semibold text-ncb-heading mb-4">Transaction Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={transactionStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {transactionStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Promise Status Distribution */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <h3 className="text-sm font-semibold text-ncb-heading mb-4">Promise Status</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={promiseStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {promiseStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Customers Table */}
      {stats.topCustomers && stats.topCustomers.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h3 className="text-sm font-semibold text-ncb-heading">Top Customers by Arrears</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-2 text-left text-[10px] font-semibold text-ncb-text uppercase tracking-wider">Customer Name</th>
                  <th className="px-4 py-2 text-right text-[10px] font-semibold text-ncb-text uppercase tracking-wider">Arrears</th>
                  <th className="px-4 py-2 text-right text-[10px] font-semibold text-ncb-text uppercase tracking-wider">Loan Balance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stats.topCustomers.map((customer, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-xs text-ncb-heading">{customer.name}</td>
                    <td className="px-4 py-2 text-right text-xs font-semibold text-red-600">
                      KES {customer.arrears.toLocaleString()}
                    </td>
                    <td className="px-4 py-2 text-right text-xs text-ncb-heading">
                      KES {customer.loanBalance.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Officer Performance Table (Admin/Supervisor only) */}
      {stats.officerPerformance && stats.officerPerformance.length > 0 && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 bg-gray-50">
            <h3 className="text-sm font-semibold text-ncb-heading">Officer Performance</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-4 py-2 text-left text-[10px] font-semibold text-ncb-text uppercase tracking-wider">Officer</th>
                  <th className="px-4 py-2 text-right text-[10px] font-semibold text-ncb-text uppercase tracking-wider">Customers</th>
                  <th className="px-4 py-2 text-right text-[10px] font-semibold text-ncb-text uppercase tracking-wider">Collected (KES)</th>
                  <th className="px-4 py-2 text-right text-[10px] font-semibold text-ncb-text uppercase tracking-wider">Success Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {stats.officerPerformance.map((officer, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-2 text-xs text-ncb-heading">{officer.Name}</td>
                    <td className="px-4 py-2 text-right text-xs text-ncb-text">{officer.TotalCustomers}</td>
                    <td className="px-4 py-2 text-right text-xs text-ncb-text">{officer.TotalCollected.toLocaleString()}</td>
                    <td className="px-4 py-2 text-right text-xs font-semibold text-green-600">{officer.SuccessRate.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReportCharts;