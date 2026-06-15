// components/reports/PerformanceReport.jsx
import React from 'react';
import { TrendingUp, DollarSign, Users, Phone, Calendar, CheckCircle, XCircle, Clock } from 'lucide-react';

const PerformanceReport = React.forwardRef(({ data, officerName, reportType }, ref) => {
  const formatCurrency = (amount) => {
    return `KES ${parseFloat(amount || 0).toLocaleString()}`;
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    const d = new Date(date);
    return d.toLocaleDateString('en-KE', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const getStatusIcon = (status) => {
    if (status === '✓ TARGET MET') return <CheckCircle size={14} className="text-green-600" />;
    if (status.includes('BELOW')) return <XCircle size={14} className="text-red-600" />;
    return <Clock size={14} className="text-yellow-600" />;
  };

  const metrics = [
    { label: 'Total Collections', value: formatCurrency(data.summary?.totalCollections), target: 'KES 400,000', status: data.summary?.totalCollections >= 400000 },
    { label: 'Monthly Collections', value: formatCurrency(data.summary?.monthlyCollections), target: 'KES 150,000', status: data.summary?.monthlyCollections >= 150000 },
    { label: 'Weekly Collections', value: formatCurrency(data.summary?.weeklyCollections), target: 'KES 40,000', status: data.summary?.weeklyCollections >= 40000 },
    { label: "Today's Collections", value: formatCurrency(data.summary?.todayCollections), target: 'KES 10,000', status: data.summary?.todayCollections >= 10000 },
    { label: 'Assigned Customers', value: data.summary?.assignedCustomers || 0, target: '15', status: data.summary?.assignedCustomers >= 15 },
    { label: 'Active Customers', value: data.summary?.activeCustomers || 0, target: '12', status: data.summary?.activeCustomers >= 12 },
    { label: 'Overdue Customers', value: data.summary?.overdueCustomers || 0, target: '0', status: data.summary?.overdueCustomers === 0 },
    { label: 'Calls Today', value: data.summary?.callsToday || 0, target: '15', status: data.summary?.callsToday >= 15 },
    { label: 'Calls This Week', value: data.summary?.callsWeek || 0, target: '75', status: data.summary?.callsWeek >= 75 },
    { label: 'Completed Assignments', value: data.summary?.completedAssignments || 0, target: '10', status: data.summary?.completedAssignments >= 10 }
  ];

  return (
    <div ref={ref} className="bg-white p-8 max-w-4xl mx-auto" style={{ fontFamily: 'Century Gothic, sans-serif' }}>
      {/* Header */}
      <div className="text-center mb-8 pb-4 border-b-2 border-ncb-blue">
        <h1 className="text-2xl font-bold text-ncb-heading mb-2">PERFORMANCE DASHBOARD</h1>
        <p className="text-xs text-ncb-text">Loan Officer Performance Analysis • Generated: {new Date().toLocaleDateString('en-KE', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })} (EAT)</p>
      </div>

      {/* Officer Info */}
      <div className="flex justify-between items-start mb-6 p-4 bg-gradient-to-r from-ncb-blue/5 to-transparent rounded-lg">
        <div>
          <h2 className="text-xl font-bold text-ncb-heading">{officerName}</h2>
          <p className="text-sm text-ncb-text">{data.officer?.loanType || 'Collections Officer'}</p>
          <p className="text-xs text-ncb-text">{data.officer?.email || 'officer@rekova.com'}</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-semibold text-ncb-heading">PERFORMANCE METRICS</p>
          <p className="text-2xl font-bold text-ncb-blue">{data.summary?.collectionRate || 0}%</p>
          <p className="text-xs text-ncb-text">Collection Rate</p>
          <p className="text-sm font-bold text-ncb-heading mt-1">{data.summary?.callConversion || 0}%</p>
          <p className="text-xs text-ncb-text">Call Conversion</p>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-200">
          <DollarSign size={20} className="mx-auto mb-1 text-ncb-blue" />
          <p className="text-xs text-ncb-text">Total Collections</p>
          <p className="text-sm font-bold text-ncb-heading">{formatCurrency(data.summary?.totalCollections)}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-200">
          <Calendar size={20} className="mx-auto mb-1 text-ncb-blue" />
          <p className="text-xs text-ncb-text">Monthly Collections</p>
          <p className="text-sm font-bold text-ncb-heading">{formatCurrency(data.summary?.monthlyCollections)}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-200">
          <TrendingUp size={20} className="mx-auto mb-1 text-ncb-blue" />
          <p className="text-xs text-ncb-text">Weekly Collections</p>
          <p className="text-sm font-bold text-ncb-heading">{formatCurrency(data.summary?.weeklyCollections)}</p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3 text-center border border-gray-200">
          <Users size={20} className="mx-auto mb-1 text-ncb-blue" />
          <p className="text-xs text-ncb-text">Assigned Customers</p>
          <p className="text-sm font-bold text-ncb-heading">{data.summary?.assignedCustomers || 0}</p>
        </div>
      </div>

      {/* Collections Summary Table */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-ncb-heading mb-3 pb-1 border-b-2 border-ncb-blue">COLLECTIONS SUMMARY</h3>
        <table className="w-full text-sm">
          <tbody>
            <tr className="border-b border-gray-100">
              <td className="py-2 text-ncb-text">Today</td>
              <td className="py-2 text-right font-semibold text-ncb-heading">{formatCurrency(data.summary?.todayCollections)}</td>
            </tr>
            <tr className="border-b border-gray-100">
              <td className="py-2 text-ncb-text">Weekly</td>
              <td className="py-2 text-right font-semibold text-ncb-heading">{formatCurrency(data.summary?.weeklyCollections)}</td>
            </tr>
            <tr className="border-b border-gray-100">
              <td className="py-2 text-ncb-text">Monthly</td>
              <td className="py-2 text-right font-semibold text-ncb-heading">{formatCurrency(data.summary?.monthlyCollections)}</td>
            </tr>
            <tr className="border-b border-gray-100">
              <td className="py-2 text-ncb-text">Total</td>
              <td className="py-2 text-right font-bold text-ncb-heading">{formatCurrency(data.summary?.totalCollections)}</td>
            </tr>
            <tr>
              <td className="py-2 text-ncb-text">Overdue</td>
              <td className="py-2 text-right font-semibold text-red-600">{formatCurrency(data.summary?.overdueAmount)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Performance Metrics Table */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-ncb-heading mb-3 pb-1 border-b-2 border-ncb-blue">PERFORMANCE METRICS</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-3 py-2 text-left text-[10px] font-semibold text-ncb-text">Metric</th>
                <th className="px-3 py-2 text-right text-[10px] font-semibold text-ncb-text">Value</th>
                <th className="px-3 py-2 text-right text-[10px] font-semibold text-ncb-text">Target</th>
                <th className="px-3 py-2 text-center text-[10px] font-semibold text-ncb-text">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {metrics.map((metric, idx) => (
                <tr key={idx}>
                  <td className="px-3 py-2 text-xs text-ncb-heading">{metric.label}</td>
                  <td className="px-3 py-2 text-right text-xs font-semibold text-ncb-heading">{metric.value}</td>
                  <td className="px-3 py-2 text-right text-xs text-ncb-text">{metric.target}</td>
                  <td className="px-3 py-2 text-center">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-medium ${metric.status ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {getStatusIcon(metric.status)}
                      {metric.status ? 'TARGET MET' : 'BELOW TARGET'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Status */}
      <div className="mb-6">
        <h3 className="text-sm font-semibold text-ncb-heading mb-3 pb-1 border-b-2 border-ncb-blue">CUSTOMER STATUS</h3>
        <div className="flex justify-around items-center py-3 bg-gray-50 rounded-lg">
          <div className="text-center">
            <p className="text-2xl font-bold text-ncb-heading">{data.summary?.activeCustomers || 0}</p>
            <p className="text-xs text-ncb-text">Active</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{data.summary?.overdueCustomers || 0}</p>
            <p className="text-xs text-ncb-text">Overdue</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-ncb-blue">{data.summary?.assignedCustomers || 0}</p>
            <p className="text-xs text-ncb-text">Total</p>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      {data.transactions && data.transactions.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-ncb-heading mb-3 pb-1 border-b-2 border-ncb-blue">RECENT TRANSACTIONS</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-2 py-1 text-left">Date</th>
                  <th className="px-2 py-1 text-left">Transaction ID</th>
                  <th className="px-2 py-1 text-left">Customer</th>
                  <th className="px-2 py-1 text-right">Amount</th>
                  <th className="px-2 py-1 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {data.transactions.slice(0, 5).map((t, idx) => (
                  <tr key={idx}>
                    <td className="px-2 py-1 text-ncb-text">{formatDate(t.createdAt)}</td>
                    <td className="px-2 py-1 font-mono text-ncb-text">{t.transactionId?.slice(-8)}</td>
                    <td className="px-2 py-1 text-ncb-heading">{t.customerName || 'Unknown'}</td>
                    <td className="px-2 py-1 text-right font-semibold text-ncb-heading">{formatCurrency(t.amount)}</td>
                    <td className="px-2 py-1 text-center">
                      <span className={`px-1.5 py-0.5 rounded-full text-[8px] font-medium ${t.status === 'SUCCESS' ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 pt-4 text-center border-t border-gray-200">
        <p className="text-[8px] text-ncb-text">
          Report generated by Collections System • {new Date().toLocaleDateString('en-KE', { day: '2-digit', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })} (EAT)
        </p>
        <p className="text-[8px] text-ncb-text mt-1">Powered by NCBA Group</p>
      </div>
    </div>
  );
});

PerformanceReport.displayName = 'PerformanceReport';

export default PerformanceReport;