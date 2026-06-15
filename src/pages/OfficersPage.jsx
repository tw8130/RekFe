// src/pages/OfficersPage.jsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RefreshCw,
  Users,
  UserCheck,
  TrendingUp,
  Medal,
    HandCoins,
  Eye,
  XCircle,
  Edit2,
  Save,
  Target,
  DollarSign,
  Phone,
  Mail,
  Calendar,
  Briefcase,
  Loader,
  AlertCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import authService from '../services/auth.service';
import { authAxios } from '../services/api';

const OfficersPage = () => {
  const navigate = useNavigate();
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [showOfficerModal, setShowOfficerModal] = useState(false);
  const [showTargetModal, setShowTargetModal] = useState(false);
  const [editingLoanType, setEditingLoanType] = useState(false);
  const [saving, setSaving] = useState(false);
  const [targetData, setTargetData] = useState({
    monthlyTarget: '',
    weeklyTarget: '',
    dailyCalls: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);

  // Predefined loan types
  const loanTypes = [
    { value: 'Consumer Loans', label: 'Consumer Loans', icon: '🏠' },
    { value: 'Digital Loan', label: 'Digital Loan', icon: '📱' },
    { value: 'Asset Finance', label: 'Asset Finance', icon: '🏢' },
    { value: 'Credit Cards', label: 'Credit Cards', icon: '💳' },
    { value: 'SME', label: 'SME', icon: '💼' }
  ];

  useEffect(() => {
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    setIsAdmin(user?.role === 'admin' || user?.role === 'ADMIN');
    fetchOfficers();
  }, []);

  const fetchOfficers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the supervisor endpoint instead of auth/users
      const response = await authAxios.get('/supervisor/officers');
      
      if (response.data.success) {
        setOfficers(response.data.data || []);
      } else {
        setError(response.data.message || 'Failed to load officers');
      }
    } catch (err) {
      console.error('Error fetching officers:', err);
      if (err.response?.status === 403) {
        setError('You do not have permission to view officers. Please contact an administrator.');
      } else {
        setError(err.response?.data?.message || 'Failed to load officers data');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateLoanType = async (officerId, newLoanType) => {
    try {
      setSaving(true);
      const response = await authAxios.put(`/supervisor/officers/${officerId}/loan-type`, {
        loanType: newLoanType
      });
      
      if (response.data.success) {
        setOfficers(prev => prev.map(o => 
          o.id === officerId ? { ...o, loanType: newLoanType } : o
        ));
        if (selectedOfficer?.id === officerId) {
          setSelectedOfficer({ ...selectedOfficer, loanType: newLoanType });
        }
        alert('Loan type updated successfully');
        setEditingLoanType(false);
      } else {
        alert(response.data.message || 'Failed to update loan type');
      }
    } catch (err) {
      console.error('Error updating loan type:', err);
      alert(err.response?.data?.message || 'Failed to update loan type');
    } finally {
      setSaving(false);
    }
  };

  const handleSetTarget = async () => {
    if (!targetData.monthlyTarget && !targetData.weeklyTarget && !targetData.dailyCalls) {
      alert('Please enter at least one target value');
      return;
    }
    
    try {
      setSaving(true);
      const response = await authAxios.post(`/supervisor/officers/${selectedOfficer.id}/targets`, targetData);
      
      if (response.data.success) {
        alert('Targets set successfully');
        setShowTargetModal(false);
        setTargetData({ monthlyTarget: '', weeklyTarget: '', dailyCalls: '' });
      } else {
        alert(response.data.message || 'Failed to set targets');
      }
    } catch (err) {
      console.error('Error setting targets:', err);
      alert(err.response?.data?.message || 'Failed to set targets');
    } finally {
      setSaving(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-KE', {
      style: 'currency',
      currency: 'KES',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat('en-KE').format(num || 0);
  };

  // Filter officers
  const filteredOfficers = officers.filter(officer => {
    const fullName = `${officer.firstName || ''} ${officer.lastName || ''}`.toLowerCase();
    const username = (officer.username || '').toLowerCase();
    const email = (officer.email || '').toLowerCase();
    const search = searchTerm.toLowerCase();
    
    return fullName.includes(search) || username.includes(search) || email.includes(search);
  });

  const totalPages = Math.ceil(filteredOfficers.length / rowsPerPage);
  const paginatedOfficers = filteredOfficers.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // Stats cards
  const stats = [
    { title: 'Total Officers', value: officers.length, icon: Users, color: "bg-blue-500" },
    { title: 'Total Customers Assigned', value: officers.reduce((sum, o) => sum + (o.assignedCustomers || 0), 0), icon: UserCheck, color: "bg-green-500" },
    { title: 'Total Collections', value: formatCurrency(officers.reduce((sum, o) => sum + (o.totalCollected || 0), 0)), icon: HandCoins, color: 'bg-yellow-500' },
    { title: 'Avg Collection Rate', value: `${(officers.reduce((sum, o) => sum + (o.collectionRate || 0), 0) / (officers.length || 1)).toFixed(1)}%`, icon: TrendingUp, color: 'bg-purple-500' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-120px)]">
        <div className="text-center">
          <Loader size={32} className="animate-spin text-ncb-blue mx-auto mb-3" />
          <p className="text-xs text-ncb-text">Loading officers...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-5 space-y-5 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-ncb-heading">Officers Management</h1>
          <p className="text-xs text-ncb-text mt-0.5">
            Manage collection officers, assign loan types, and set performance targets
          </p>
        </div>
        <button
          onClick={fetchOfficers}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white rounded-lg border border-gray-200 shadow-sm p-3">
              <div className="p-1.5 rounded-lg bg-ncb-heading/10 inline-block mb-2">
                <Icon size={14} className="text-ncb-heading" />
              </div>
              <p className="text-[10px] font-semibold text-ncb-text uppercase tracking-wider">{stat.title}</p>
              <p className="text-base font-bold text-ncb-heading mt-0.5">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative">
        <input
          type="text"
          placeholder="Search officers by name, username, or email..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full pl-9 pr-3 py-1.5 text-xs text-ncb-heading bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-ncb-blue focus:border-transparent"
        />
        <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-red-600 text-xs">
          <AlertCircle size={14} />
          <span>{error}</span>
        </div>
      )}

      {/* Officers Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">#</th>
                <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Officer</th>
                <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Loan Type</th>
                <th className="px-3 py-2 text-center text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Customers</th>
                <th className="px-3 py-2 text-right text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Collected</th>
                <th className="px-3 py-2 text-center text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Rate</th>
                <th className="px-3 py-2 text-center text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedOfficers.map((officer, idx) => {
                const globalIndex = (currentPage - 1) * rowsPerPage + idx;
                const rank = globalIndex + 1;
                const rankClass = rank === 1 ? 'text-yellow-600 font-bold' : rank === 2 ? 'text-gray-500 font-bold' : rank === 3 ? 'text-amber-600 font-bold' : 'text-gray-400';
                
                return (
                  <tr 
                    key={officer.id} 
                    className="hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => {
                      setSelectedOfficer(officer);
                      setShowOfficerModal(true);
                    }}
                  >
                    <td className="px-3 py-2">
                      <span className={`text-[11px] font-bold ${rankClass}`}>
                        {rank}
                        {rank === 1 && <span className="ml-1">🥇</span>}
                        {rank === 2 && <span className="ml-1">🥈</span>}
                        {rank === 3 && <span className="ml-1">🥉</span>}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <div>
                          <p className="text-[11px] font-medium text-ncb-heading">
                            {officer.firstName} {officer.lastName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <span className="inline-flex px-1.5 py-0.5 text-ncb-heading text-[9px] font-medium">
                        {officer.loanType || 'Not Assigned'}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center text-[11px] font-semibold text-ncb-heading">
                      {officer.assignedCustomers || 0}
                    </td>
                    <td className="px-3 py-2 text-right text-[11px] font-semibold text-green-600">
                      {formatCurrency(officer.totalCollected)}
                    </td>
                    <td className="px-3 py-2 text-center">
                      <span className={`inline-flex px-1.5 py-0.5 rounded-full text-[9px] font-medium ${
                        (officer.collectionRate || 0) >= 70 ? 'bg-green-50 text-green-700' : 
                        (officer.collectionRate || 0) >= 40 ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-700'
                      }`}>
                        {(officer.collectionRate || 0).toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-3 py-2 text-center">
                      <button className="text-ncb-blue hover:text-ncb-blue-light">
                        <Eye size={14} />
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredOfficers.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-3 py-8 text-center text-xs text-ncb-text">
                    No officers found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {filteredOfficers.length > 0 && (
          <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between bg-gray-50">
            <div className="text-[10px] text-ncb-text">
              Showing {((currentPage - 1) * rowsPerPage) + 1} to {Math.min(currentPage * rowsPerPage, filteredOfficers.length)} of {filteredOfficers.length}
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

      {/* Officer Details Modal - Same as before */}
      {showOfficerModal && selectedOfficer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowOfficerModal(false)}>
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[85vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-ncb-blue/20 flex items-center justify-center">
                  <span className="text-base font-bold text-ncb-blue">
                    {(selectedOfficer.firstName?.[0] || selectedOfficer.username?.[0] || 'O').toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-ncb-heading">
                    {selectedOfficer.firstName} {selectedOfficer.lastName}
                  </h3>
                  <p className="text-[10px] text-ncb-text">{selectedOfficer.username}</p>
                </div>
              </div>
              <button onClick={() => setShowOfficerModal(false)} className="p-1 rounded hover:bg-gray-100">
                <XCircle size={16} className="text-ncb-text" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Contact Information */}
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <h4 className="text-xs font-semibold text-ncb-heading mb-2">Contact Information</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px]">
                    <Mail size={12} className="text-ncb-text" />
                    <span className="text-gray-600">Email:</span>
                    <span className="text-ncb-heading">{selectedOfficer.email || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <Phone size={12} className="text-ncb-text" />
                    <span className="text-gray-600">Phone:</span>
                    <span className="text-ncb-heading">{selectedOfficer.phone || 'N/A'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px]">
                    <Calendar size={12} className="text-ncb-text" />
                    <span className="text-gray-600">Joined:</span>
                    <span className="text-ncb-heading">
                      {selectedOfficer.createdAt ? new Date(selectedOfficer.createdAt).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Loan Type Management */}
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="text-xs font-semibold text-ncb-heading">Loan Type Assignment</h4>
                  {isAdmin && !editingLoanType && (
                    <button
                      onClick={() => setEditingLoanType(true)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-medium text-ncb-blue bg-ncb-blue/10 rounded hover:bg-ncb-blue/20"
                    >
                      <Edit2 size={10} />
                      Edit
                    </button>
                  )}
                </div>
                
                {editingLoanType ? (
                  <div className="flex gap-2">
                    <select
                      value={selectedOfficer.loanType || ''}
                      onChange={(e) => setSelectedOfficer({ ...selectedOfficer, loanType: e.target.value })}
                      className="flex-1 px-2 py-1 text-[11px] border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-ncb-blue"
                    >
                      <option value="">Select Loan Type</option>
                      {loanTypes.map(lt => (
                        <option key={lt.value} value={lt.value}>{lt.icon} {lt.label}</option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleUpdateLoanType(selectedOfficer.id, selectedOfficer.loanType)}
                      disabled={saving}
                      className="px-2 py-1 text-[10px] font-medium text-white bg-green-600 rounded hover:bg-green-700"
                    >
                      {saving ? <Loader size={10} className="animate-spin" /> : <Save size={10} />}
                    </button>
                    <button
                      onClick={() => {
                        setEditingLoanType(false);
                        setSelectedOfficer({ ...selectedOfficer, loanType: officers.find(o => o.id === selectedOfficer.id)?.loanType });
                      }}
                      className="px-2 py-1 text-[10px] font-medium text-gray-600 bg-gray-200 rounded hover:bg-gray-300"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="inline-flex px-2 py-1 rounded-full bg-ncb-blue/10 text-ncb-blue text-[11px] font-medium">
                      {selectedOfficer.loanType || 'Not Assigned'}
                    </span>
                    {!selectedOfficer.loanType && isAdmin && (
                      <span className="text-[9px] text-yellow-600">⚠️ Please assign a loan type</span>
                    )}
                  </div>
                )}
              </div>

              {/* Performance Metrics */}
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <h4 className="text-xs font-semibold text-ncb-heading mb-2">Performance Metrics</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-2 bg-white rounded border border-gray-200">
                    <p className="text-[9px] text-ncb-text">Assigned Customers</p>
                    <p className="text-sm font-bold text-ncb-heading">{selectedOfficer.assignedCustomers || 0}</p>
                  </div>
                  <div className="text-center p-2 bg-white rounded border border-gray-200">
                    <p className="text-[9px] text-ncb-text">Total Collected</p>
                    <p className="text-sm font-bold text-green-600">{formatCurrency(selectedOfficer.totalCollected)}</p>
                  </div>
                  <div className="text-center p-2 bg-white rounded border border-gray-200">
                    <p className="text-[9px] text-ncb-text">Collection Rate</p>
                    <p className="text-sm font-bold text-ncb-heading">{(selectedOfficer.collectionRate || 0).toFixed(1)}%</p>
                  </div>
                  <div className="text-center p-2 bg-white rounded border border-gray-200">
                    <p className="text-[9px] text-ncb-text">Transactions</p>
                    <p className="text-sm font-bold text-ncb-heading">{selectedOfficer.transactionCount || 0}</p>
                  </div>
                </div>
              </div>

              {/* Set Targets */}
              <button
                onClick={() => setShowTargetModal(true)}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-white bg-ncb-heading rounded-md hover:bg-ncb-heading-dark transition-colors"
              >
                <Target size={14} />
                Set Performance Targets
              </button>
            </div>

            <div className="px-4 py-3 border-t border-gray-200">
              <button
                onClick={() => setShowOfficerModal(false)}
                className="w-full px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Set Targets Modal */}
      {showTargetModal && selectedOfficer && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowTargetModal(false)}>
          <div className="bg-white rounded-lg max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-ncb-heading">
                Set Targets - {selectedOfficer.firstName} {selectedOfficer.lastName}
              </h3>
              <button onClick={() => setShowTargetModal(false)} className="p-1 rounded hover:bg-gray-100">
                <XCircle size={16} className="text-ncb-text" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="block text-[10px] font-medium text-gray-700 mb-0.5">Monthly Target (KES)</label>
                <input
                  type="number"
                  value={targetData.monthlyTarget}
                  onChange={(e) => setTargetData({ ...targetData, monthlyTarget: e.target.value })}
                  placeholder="e.g., 500000"
                  className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-ncb-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-gray-700 mb-0.5">Weekly Target (KES)</label>
                <input
                  type="number"
                  value={targetData.weeklyTarget}
                  onChange={(e) => setTargetData({ ...targetData, weeklyTarget: e.target.value })}
                  placeholder="e.g., 125000"
                  className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-ncb-blue"
                />
              </div>
              <div>
                <label className="block text-[10px] font-medium text-gray-700 mb-0.5">Daily Calls Target</label>
                <input
                  type="number"
                  value={targetData.dailyCalls}
                  onChange={(e) => setTargetData({ ...targetData, dailyCalls: e.target.value })}
                  placeholder="e.g., 20"
                  className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-ncb-blue"
                />
              </div>
            </div>
            <div className="px-4 py-3 border-t border-gray-200 flex gap-2">
              <button
                onClick={() => setShowTargetModal(false)}
                className="flex-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSetTarget}
                disabled={saving}
                className="flex-1 px-3 py-1.5 text-xs font-medium text-white bg-ncb-heading rounded hover:bg-ncb-heading-dark disabled:opacity-50"
              >
                {saving ? <Loader size={12} className="animate-spin mx-auto" /> : 'Set Targets'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OfficersPage;