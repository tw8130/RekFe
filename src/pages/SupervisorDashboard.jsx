// src/pages/SupervisorDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    RefreshCw,
    Users,
    TrendingUp,
    AlertCircle,
    Wallet,
   
    DollarSign,
    UserCheck,
    UserPlus,
    Eye,
    XCircle,
    Activity,
    Building2,
    CreditCard,
    Briefcase,
    Home,
    Smartphone,
    Loader,
    Bell,
    AlertTriangle
} from "lucide-react";
import authService from "../services/auth.service";
import { authAxios } from "../services/api";

const SupervisorDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [dashboardData, setDashboardData] = useState(null);
    const [selectedLoanType, setSelectedLoanType] = useState(null);
    const [loanTypeOfficers, setLoanTypeOfficers] = useState([]);
    const [showOfficersModal, setShowOfficersModal] = useState(false);
    const [distributing, setDistributing] = useState(false);
    const [distributingAll, setDistributingAll] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [showNotification, setShowNotification] = useState(false);
    const [unassignedSummary, setUnassignedSummary] = useState(null);

    const loanTypeConfig = {
        "Consumer Loans": { icon: Home, color: "bg-ncb-heading-light", gradient: "from-ncb-heading-light to-ncb-heading-dark" },
        "Digital Loan": { icon: Smartphone, color: "bg-ncb-heading-light", gradient: "from-ncb-heading-light to-ncb-heading-dark" },
        "Asset Finance": { icon: Building2, color: "bg-ncb-heading-light", gradient: "from-ncb-heading-light to-ncb-heading-dark" },
        "Credit Cards": { icon: CreditCard, color: "bg-ncb-heading-light", gradient: "from-ncb-heading-light to-ncb-heading-dark" },
        "SME": { icon: Briefcase, color: "bg-ncb-heading-light", gradient: "from-ncb-heading-light to-ncb-heading-dark" }
    };

    useEffect(() => {
        const user = authService.getCurrentUser();
        setCurrentUser(user);
        fetchDashboardData();
        checkUnassignedCustomers();
    }, []);

    const checkUnassignedCustomers = async () => {
        try {
            const response = await authAxios.get('/supervisor/unassigned-summary');
            if (response.data.success) {
                setUnassignedSummary(response.data.data);
                if (response.data.data.hasUnassigned) {
                    // Auto-show notification if there are unassigned customers
                    setShowNotification(true);
                    // Auto-hide after 5 seconds
                    setTimeout(() => setShowNotification(false), 5000);
                }
            }
        } catch (err) {
            console.error('Error checking unassigned customers:', err);
        }
    };

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            setError(null);

            const response = await authAxios.get('/supervisor/dashboard');

            if (response.data.success) {
                setDashboardData(response.data.data);
                // Also refresh unassigned count
                await checkUnassignedCustomers();
            } else {
                setError(response.data.message || 'Failed to load dashboard');
            }
        } catch (err) {
            console.error('Dashboard error:', err);
            setError(err.response?.data?.message || 'Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleLoanTypeClick = async (loanType) => {
        try {
            setLoading(true);
            const encodedLoanType = encodeURIComponent(loanType);
            const response = await authAxios.get(`/supervisor/loan-types/${encodedLoanType}/officers`);

            if (response.data.success) {
                setSelectedLoanType(loanType);
                setLoanTypeOfficers(response.data.data.officers || []);
                setShowOfficersModal(true);
            } else {
                alert(response.data.message || 'Error loading officers data');
            }
        } catch (err) {
            console.error('Error fetching officers:', err);
            alert(`Error loading officers: ${err.response?.data?.message || err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleDistribute = async (loanType) => {
        if (!confirm(`This will redistribute ALL ${loanType} customers evenly across all officers handling this loan type. Continue?`)) {
            return;
        }

        try {
            setDistributing(true);
            const response = await authAxios.post('/supervisor/assignments/distribute', {
                loanType: loanType
            });

            if (response.data.success) {
                alert(`✅ ${response.data.message}`);
                console.log('Distribution details:', response.data.data);
                fetchDashboardData();
                setShowOfficersModal(false);
            } else {
                alert(`❌ ${response.data.message}`);
            }
        } catch (err) {
            console.error('Distribution error:', err);
            alert(`Error: ${err.response?.data?.message || err.message}`);
        } finally {
            setDistributing(false);
        }
    };

    const handleDistributeAll = async () => {
        if (!confirm(`This will redistribute ALL customers across ALL loan types evenly. This action cannot be undone. Continue?`)) {
            return;
        }

        try {
            setDistributingAll(true);
            const response = await authAxios.post('/supervisor/assignments/distribute-all');

            if (response.data.success) {
                alert(`✅ ${response.data.message}`);
                fetchDashboardData();
            } else {
                alert(`❌ ${response.data.message}`);
            }
        } catch (err) {
            console.error('Distribute all error:', err);
            alert(`Error: ${err.response?.data?.message || err.message}`);
        } finally {
            setDistributingAll(false);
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

    const getLoanTypeIcon = (loanType) => {
        const config = loanTypeConfig[loanType];
        if (config) {
            const Icon = config.icon;
            return <Icon className="w-4 h-4 text-white" />;
        }
        return <Activity className="w-4 h-4 text-white" />;
    };

    const getLoanTypeColor = (loanType) => {
        const config = loanTypeConfig[loanType];
        return config ? config.color : "bg-gray-500";
    };

    const getFirstName = () => {
        if (!currentUser) return 'Supervisor';
        if (currentUser.firstName) return currentUser.firstName;
        if (currentUser.name) return currentUser.name.split(' ')[0];
        if (currentUser.username) return currentUser.username;
        return 'Supervisor';
    };

    if (loading && !dashboardData) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-120px)]">
                <div className="text-center">
                    <Loader size={32} className="animate-spin text-ncb-blue mx-auto mb-3" />
                    <p className="text-xs text-ncb-text">Loading supervisor dashboard...</p>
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
                    <button
                        onClick={fetchDashboardData}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-ncb-blue rounded-md hover:bg-ncb-blue-light"
                    >
                        <RefreshCw size={12} />
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    const stats = dashboardData || {
        totalOfficers: 0,
        totalCustomersAssigned: 0,
        totalLoanBalance: 0,
        totalArrears: 0,
        teamCollectionRate: 0,
        loanTypeDistribution: [],
        officerPerformance: []
    };

    const statCards = [
        { title: "Total Officers", value: stats.totalOfficers, icon: Users, color: "bg-blue-500" },
        { title: "Assigned Customers", value: formatNumber(stats.totalCustomersAssigned), icon: UserCheck, color: "bg-green-500" },
        { title: "Loan Portfolio", value: formatCurrency(stats.totalLoanBalance), icon: Wallet, color: "bg-purple-500" },
        { title: "Total Arrears", value: formatCurrency(stats.totalArrears), icon: AlertCircle, color: "bg-red-500" },
        { title: "Collection Rate", value: `${stats.teamCollectionRate?.toFixed(1) || 0}%`, icon: TrendingUp, color: "bg-yellow-500" }
    ];

    return (
        <div className="px-4 py-5 space-y-5 bg-gray-50 min-h-screen">
            {/* Notification Banner for Unassigned Customers */}
            {showNotification && unassignedSummary?.hasUnassigned && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded-md flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <AlertTriangle size={18} className="text-yellow-600" />
                        <p className="text-xs text-yellow-800">
                            <strong>Attention:</strong> {unassignedSummary.totalUnassigned} customer(s) unassigned across {Object.keys(unassignedSummary.unassignedByLoanType || {}).length} loan type(s).
                            Click "Distribute All" to automatically assign them.
                        </p>
                    </div>
                    <button onClick={() => setShowNotification(false)} className="text-yellow-600 hover:text-yellow-800">
                        <XCircle size={16} />
                    </button>
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-bold text-ncb-heading">Welcome back, {getFirstName()}</h1>
                    <p className="text-xs text-ncb-text mt-0.5">
                        Team Management & Performance Analytics
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleDistributeAll}
                        disabled={distributingAll}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-ncb-heading rounded-md hover:bg-ncb-heading-dark disabled:opacity-50"
                    >
                        {distributingAll ? (
                            <>
                                <Loader size={12} className="animate-spin" />
                                Distributing...
                            </>
                        ) : (
                            <>
                                <UserPlus size={12} />
                                Distribute All
                            </>
                        )}
                    </button>
                    <button
                        onClick={fetchDashboardData}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                        <RefreshCw size={14} />
                        Refresh
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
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

            {/* Loan Type Distribution */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-4 py-2 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                    <h3 className="text-xs font-semibold text-ncb-heading">Loan Type Distribution</h3>
                    <span className="text-[10px] text-ncb-text">Click on any row to view and distribute customers</span>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-3 py-2 text-left text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Loan Type</th>
                                <th className="px-3 py-2 text-center text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Customers</th>
                                <th className="px-3 py-2 text-center text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Officers</th>
                                <th className="px-3 py-2 text-center text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Unassigned</th>
                                <th className="px-3 py-2 text-right text-[9px] font-semibold text-ncb-text uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {stats.loanTypeDistribution?.map((item, idx) => {
                                const Icon = loanTypeConfig[item.loanType]?.icon || Activity;
                                const colorClass = getLoanTypeColor(item.loanType);
                                const hasOfficers = item.officerCount > 0;
                                const hasCustomers = item.count > 0;
                                const hasUnassigned = item.unassignedCount > 0;

                                return (
                                    <tr
                                        key={idx}
                                        className={`hover:bg-gray-50 transition-colors ${hasOfficers ? 'cursor-pointer' : ''}`}
                                        onClick={() => hasOfficers && handleLoanTypeClick(item.loanType)}
                                    >
                                        <td className="px-3 py-2">
                                            <div className="flex items-center gap-2">
                                                <div className={`w-6 h-6 rounded ${colorClass} flex items-center justify-center`}>
                                                    <Icon size={14} className="text-white" />
                                                </div>
                                                <span className="text-[10px] font-medium text-ncb-heading">{item.loanType}</span>
                                            </div>
                                        </td>
                                        <td className="px-3 py-2 text-center">
                                            <span className="text-[10px] font-semibold text-ncb-heading">{formatNumber(item.count)}</span>
                                        </td>
                                        <td className="px-3 py-2 text-center">
                                            <span className={`inline-flex px-1.5 py-0.5 rounded-full text-[9px] font-medium ${hasOfficers ? 'bg-ncb-blue/10 text-ncb-blue' : 'bg-gray-100 text-gray-500'
                                                }`}>
                                                {item.officerCount || 0} officers
                                            </span>
                                        </td>
                                        <td className="px-3 py-2 text-center">
                                            {hasUnassigned ? (
                                                <span className="inline-flex px-1.5 py-0.5 rounded-full bg-yellow-100 text-yellow-700 text-[9px] font-medium">
                                                    {item.unassignedCount} unassigned
                                                </span>
                                            ) : (
                                                <span className="text-[9px] text-green-600">All assigned</span>
                                            )}
                                        </td>
                                        <td className="px-3 py-2 text-right">
                                            <button
                                                onClick={(e) => { e.stopPropagation(); handleDistribute(item.loanType); }}
                                                disabled={distributing || !hasOfficers || !hasCustomers}
                                                className={`inline-flex items-center gap-1 px-2 py-1 text-[9px] font-medium rounded transition-colors ${hasOfficers && hasCustomers
                                                        ? 'text-green-600 bg-green-50 hover:bg-green-100'
                                                        : 'text-gray-400 bg-gray-100 cursor-not-allowed'
                                                    }`}
                                            >
                                                <UserPlus size={10} />
                                                Distribute
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Officer Performance Table - Top 5 with positions */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                <div className="px-4 py-2 border-b border-gray-200 bg-gray-50">
                    <h3 className="text-xs font-semibold text-ncb-heading">Top 5 Officers Performance</h3>
                </div>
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
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {(stats.officerPerformance || []).slice(0, 5).map((officer, idx) => {
                                const rank = idx + 1;
                                const rankClass = rank === 1 ? 'text-yellow-600 font-bold' : rank === 2 ? 'text-gray-500 font-bold' : rank === 3 ? 'text-amber-600 font-bold' : 'text-gray-400';
                                const rowClass = rank === 1 ? 'bg-yellow-50' : rank === 2 ? 'bg-gray-50' : rank === 3 ? 'bg-ncb-status-50' : '';

                                return (
                                    <tr key={idx} className={`hover:bg-gray-50 transition-colors ${rowClass}`}>
                                        <td className="px-3 py-2">
                                            <span className={`text-[11px] font-bold ${rankClass}`}>
                                                {rank}
                                                {rank === 1 && <span className="ml-1 text-yellow-500">🥇</span>}
                                                {rank === 2 && <span className="ml-1 text-gray-400">🥈</span>}
                                                {rank === 3 && <span className="ml-1 text-amber-600">🥉</span>}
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
                                            <span className={`inline-flex px-1.5 py-0.5 rounded-full text-[9px] font-medium ${(officer.collectionRate || 0) >= 70 ? 'bg-green-50 text-green-700' :
                                                    (officer.collectionRate || 0) >= 40 ? 'bg-yellow-50 text-yellow-700' : 'bg-red-50 text-red-700'
                                                }`}>
                                                {(officer.collectionRate || 0).toFixed(1)}%
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                            {(!stats.officerPerformance || stats.officerPerformance.length === 0) && (
                                <tr>
                                    <td colSpan={6} className="px-3 py-8 text-center text-xs text-ncb-text">
                                        No officer performance data available
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Officers Modal */}
            {showOfficersModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowOfficersModal(false)}>
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] flex flex-col" onClick={(e) => e.stopPropagation()}>
                        <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className={`w-8 h-8 rounded ${getLoanTypeColor(selectedLoanType)} flex items-center justify-center`}>
                                    {getLoanTypeIcon(selectedLoanType)}
                                </div>
                                <div>
                                    <h3 className="text-sm font-semibold text-ncb-heading">
                                        {selectedLoanType} - Officers
                                    </h3>
                                    <p className="text-[10px] text-ncb-text">
                                        {loanTypeOfficers.length} officer(s) handling this loan type
                                    </p>
                                </div>
                            </div>
                            <button onClick={() => setShowOfficersModal(false)} className="p-1 rounded hover:bg-gray-100">
                                <XCircle size={16} className="text-ncb-text" />
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-3">
                            {loanTypeOfficers.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                    {loanTypeOfficers.map((officer, idx) => (
                                        <div
                                            key={idx}
                                            className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:bg-gray-50 cursor-pointer transition-all"
                                            onClick={() => {
                                                setShowOfficersModal(false);
                                                navigate(`/supervisor/officer/${officer.id}`);
                                            }}
                                        >
                                            <div className="w-10 h-10 rounded-full bg-ncb-blue/20 flex items-center justify-center flex-shrink-0">
                                                <span className="text-sm font-bold text-ncb-blue">
                                                    {(officer.firstName?.[0] || officer.username?.[0] || 'O').toUpperCase()}
                                                </span>
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-medium text-ncb-heading truncate">
                                                    {officer.firstName} {officer.lastName}
                                                </p>
                                                <p className="text-[10px] text-ncb-text truncate">{officer.email}</p>
                                                <div className="flex gap-3 mt-1">
                                                    <span className="text-[9px] font-medium text-ncb-blue">
                                                        📋 {officer.assignedCustomers || 0} assigned
                                                    </span>
                                                </div>
                                            </div>
                                            <Eye size={16} className="text-ncb-text flex-shrink-0" />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-8">
                                    <Users size={48} className="mx-auto mb-3 text-gray-300" />
                                    <p className="text-sm text-ncb-text">No officers assigned to this loan type</p>
                                </div>
                            )}
                        </div>

                        <div className="px-4 py-3 border-t border-gray-200 flex gap-2">
                            <button
                                onClick={() => handleDistribute(selectedLoanType)}
                                disabled={distributing || loanTypeOfficers.length === 0}
                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {distributing ? (
                                    <>
                                        <Loader size={14} className="animate-spin" />
                                        Distributing...
                                    </>
                                ) : (
                                    <>
                                        <UserPlus size={14} />
                                        Distribute All {selectedLoanType} Customers
                                    </>
                                )}
                            </button>
                            <button
                                onClick={() => setShowOfficersModal(false)}
                                className="px-4 py-2 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SupervisorDashboard;