// src/pages/CustomerDetails.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
    ArrowLeft,
    Download,
    Smartphone,
    MessageCircle,
    User,
    Wallet,
    Receipt,
    Calendar,
    Plus,
    RefreshCw,
    CheckCircle,
    XCircle,
    Clock,
    AlertCircle
} from 'lucide-react';
import authService from '../services/auth.service';
import { authAxios } from '../services/api';
import MPesaStkPopup from '../components/payments/MPesaStkPopup';
import SuccessBanner from '../components/common/SuccessBanner';
import PaymentMethodSelector from '../components/payments/PaymentMethodSelector';

const CustomerDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [transactionsLoading, setTransactionsLoading] = useState(false);

    const [userRole, setUserRole] = useState('officer');
    const [isSupervisor, setIsSupervisor] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);

    const [newComment, setNewComment] = useState('');
    const [savingComment, setSavingComment] = useState(false);
    const [commentHistory, setCommentHistory] = useState([]);
    const [commentsLoading, setCommentsLoading] = useState(false);

    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [showConfirmationModal, setShowConfirmationModal] = useState(false);
    const [paymentData, setPaymentData] = useState({
        phoneNumber: '',
        alternativePhoneNumber: '',
        amount: '',
        useAlternativeNumber: false
    });

    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('MPESA');
    const [bankDetails, setBankDetails] = useState({
        bankCode: '',
        accountNumber: ''
    });
    const [processingPayment, setProcessingPayment] = useState(false);
    const [paymentInitiated, setPaymentInitiated] = useState(false);

    const [showWhatsAppChat, setShowWhatsAppChat] = useState(false);
    const [activeTransaction, setActiveTransaction] = useState(null);
    const [hasActiveTransaction, setHasActiveTransaction] = useState(false);
    const [activeTransactionStatus, setActiveTransactionStatus] = useState(null);

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const [promises, setPromises] = useState([]);
    const [promisesLoading, setPromisesLoading] = useState(false);
    const [showPromiseModal, setShowPromiseModal] = useState(false);
    const [promiseData, setPromiseData] = useState({
        promiseAmount: '',
        promiseDate: '',
        promiseType: 'FULL_PAYMENT',
        notes: ''
    });

    const kenyanBanks = [
        { code: '01', name: 'KCB Bank Kenya' },
        { code: '02', name: 'Equity Bank' },
        { code: '03', name: 'Co-operative Bank' },
        { code: '04', name: 'Absa Bank Kenya' },
        { code: '05', name: 'Stanbic Bank' },
        { code: '06', name: 'Standard Chartered' },
        { code: '07', name: 'NCBA Bank' },
        { code: '08', name: 'Diamond Trust Bank (DTB)' },
        { code: '09', name: 'I&M Bank' },
        { code: '10', name: 'Family Bank' }
    ];

    const [activeTab, setActiveTab] = useState('customers');
    const [searchParams] = useSearchParams();

    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [transactionModalOpen, setTransactionModalOpen] = useState(false);

    const [showSuccessBanner, setShowSuccessBanner] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');

    useEffect(() => {
        const tabParam = searchParams.get('activeTab');
        if (tabParam && ['customers', 'arrears', 'promises'].includes(tabParam)) {
            setActiveTab(tabParam);
        }
    }, [searchParams]);

    const getUserInfo = () => {
        const user = authService.getCurrentUser();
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

        if (!id || id === 'undefined' || id === 'null') {
            setError('Invalid customer ID');
            setLoading(false);
            return;
        }

        fetchCustomerDetails();
        fetchCustomerTransactions();
        fetchCustomerComments();
        fetchCustomerPromises();
    }, [id]);

    useEffect(() => {
        const checkActiveTransactions = () => {
            if (!Array.isArray(transactions)) {
                setHasActiveTransaction(false);
                setActiveTransactionStatus(null);
                return;
            }
            const activeTx = transactions.find(tx => {
                const status = tx.status?.toLowerCase();
                return status === 'pending' || status === 'initiated';
            });
            setHasActiveTransaction(!!activeTx);
            if (activeTx) setActiveTransactionStatus(activeTx.status);
        };
        checkActiveTransactions();
    }, [transactions]);

    useEffect(() => {
        let pollInterval;
        if (hasActiveTransaction && Array.isArray(transactions)) {
            pollInterval = setInterval(() => fetchCustomerTransactions(), 5000);
        }
        return () => { if (pollInterval) clearInterval(pollInterval); };
    }, [hasActiveTransaction, id]);

    const fetchCustomerDetails = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await authAxios.get(`/customers/${id}`);
            if (response.data.success) {
                const customerData = response.data.data;
                setCustomer(customerData);
                setPaymentData({
                    phoneNumber: customerData.phoneNumber || '',
                    alternativePhoneNumber: '',
                    amount: customerData.arrears || '',
                    useAlternativeNumber: false
                });
            } else {
                setError(response.data.message || 'Failed to load customer details');
            }
        } catch (error) {
            if (error.response?.status === 401) {
                authService.logout();
                navigate('/login');
                return;
            }
            setError(error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomerTransactions = async () => {
        if (!id || id === 'undefined') return;
        try {
            setTransactionsLoading(true);
            const response = await authAxios.get(`/transactions?customerId=${id}&limit=10&sort=-createdAt`);
            if (response.data.success) {
                const newTransactions = Array.isArray(response.data.data)
                    ? response.data.data
                    : Array.isArray(response.data.data?.transactions)
                        ? response.data.data.transactions
                        : [];
                setTransactions(newTransactions);
            } else {
                setTransactions([]);
            }
        } catch (error) {
            console.error('Error fetching transactions:', error);
            setTransactions([]);
        } finally {
            setTransactionsLoading(false);
        }
    };

    const fetchCustomerComments = async () => {
        if (!id || id === 'undefined') return;
        try {
            setCommentsLoading(true);
            const response = await authAxios.get(`/comments/customer/${id}`);
            if (response.data.success) {
                const comments = response.data.data || [];
                const sortedComments = comments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                setCommentHistory(sortedComments);
            }
        } catch (error) {
            console.log('Comments endpoint not available:', error);
            setCommentHistory([]);
        } finally {
            setCommentsLoading(false);
        }
    };

    const fetchCustomerPromises = async () => {
        if (!id || id === 'undefined') return;
        try {
            setPromisesLoading(true);
            const response = await authAxios.get(`/promises/customer/${id}?limit=10`);
            if (response.data.success) {
                const promisesData = Array.isArray(response.data.data) ? response.data.data : [];
                setPromises(promisesData);
            } else {
                setPromises([]);
            }
        } catch (error) {
            console.error('Error fetching promises:', error);
            setPromises([]);
        } finally {
            setPromisesLoading(false);
        }
    };

    const saveComment = async () => {
        if (!newComment.trim()) return;
        try {
            setSavingComment(true);
            const user = authService.getCurrentUser();
            const currentUser = user?.name || user?.username || 'Agent';

            const tempId = `temp_${Date.now()}`;
            const optimisticComment = {
                id: tempId,
                text: newComment.trim(),
                createdBy: currentUser,
                createdAt: new Date().toISOString(),
                isOptimistic: true
            };
            setCommentHistory(prev => [optimisticComment, ...prev]);

            const commentText = newComment;
            setNewComment('');

            const response = await authAxios.post(`/comments/customer/${id}`, {
                text: commentText.trim()
            });

            if (response.data.success) {
                const savedComment = response.data.data;
                setCommentHistory(prev => prev.map(comment =>
                    comment.id === tempId ? {
                        id: savedComment.id,
                        text: savedComment.text,
                        createdBy: savedComment.createdBy,
                        createdAt: savedComment.createdAt
                    } : comment
                ));
            } else {
                setCommentHistory(prev => prev.map(comment =>
                    comment.id === tempId ? { ...comment, saveFailed: true } : comment
                ));
                setError('Failed to save comment. Please try again.');
                setTimeout(() => setError(null), 3000);
            }
        } catch (error) {
            console.error('Error saving comment:', error);
            setError('Failed to save comment. Please try again.');
            setTimeout(() => setError(null), 3000);
        } finally {
            setSavingComment(false);
        }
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
        } catch { return 'N/A'; }
    };

    const formatDateTimeDMY = (dateString) => {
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

    const formatCurrency = (amount) => {
        const numAmount = parseFloat(amount || 0);
        return new Intl.NumberFormat('en-KE', { style: 'currency', currency: 'KES', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(numAmount);
    };

    const getTransactionNumber = (transaction) => {
        if (transaction.transactionId && transaction.transactionId.startsWith('T')) return transaction.transactionId;
        if (transaction.transactionId) return `T${transaction.transactionId}`;
        if (transaction.mpesaReceiptNumber) return `T${transaction.mpesaReceiptNumber}`;
        if (transaction.receiptNumber) return `T${transaction.receiptNumber}`;
        if (transaction.checkoutRequestId) return `TCHK${transaction.checkoutRequestId.substring(0, 8)}`;
        if (transaction._id) return `T${transaction._id.substring(0, 8).toUpperCase()}`;
        return `T${Date.now().toString().substring(5)}`;
    };

    const getStatusColor = (arrears) => {
        const arrearsAmount = parseFloat(arrears || 0);
        if (arrearsAmount === 0) return 'text-green-600';
        if (arrearsAmount > 0 && arrearsAmount <= 1000) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getStatusText = (arrears) => {
        const arrearsAmount = parseFloat(arrears || 0);
        if (arrearsAmount === 0) return 'Current';
        if (arrearsAmount > 0 && arrearsAmount <= 1000) return 'Warning';
        return 'In Arrears';
    };

    const getStatusConfig = (status) => {
        const statusUpper = status?.toUpperCase();
        switch (statusUpper) {
            case 'SUCCESS': return { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' };
            case 'FAILED': return { icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' };
            case 'PENDING': return { icon: Clock, color: 'text-yellow-600', bg: 'bg-yellow-50' };
            default: return { icon: Clock, color: 'text-gray-500', bg: 'bg-gray-50' };
        }
    };

    const updatePromiseStatus = async (promiseId, status) => {
        try {
            const response = await authAxios.patch(`/promises/${promiseId}/status`, { status });
            if (response.data.success) {
                await fetchCustomerPromises();
            }
        } catch (error) {
            console.error('Error updating promise:', error);
        }
    };

    const createPromise = async () => {
        if (!promiseData.promiseAmount || !promiseData.promiseDate) {
            setError('Please enter amount and date');
            return;
        }
        try {
            const response = await authAxios.post('/promises', {
                customerId: id,
                promiseAmount: parseFloat(promiseData.promiseAmount),
                promiseDate: promiseData.promiseDate,
                promiseType: promiseData.promiseType,
                notes: promiseData.notes
            });
            if (response.data.success) {
                setPromiseData({ promiseAmount: '', promiseDate: '', promiseType: 'FULL_PAYMENT', notes: '' });
                setShowPromiseModal(false);

                const amount = promiseData.promiseAmount;
                const date = new Date(promiseData.promiseDate).toLocaleDateString('en-KE');
                setSuccessMessage(`Promise created successfully - KES ${amount} due on ${date}`);
                setShowSuccessBanner(true);

                fetchCustomerPromises();
            }
        } catch (error) {
            console.error('Error creating promise:', error);
            setError(error.response?.data?.message || 'Failed to create promise');
        }
    };

    const handleProcessPayment = () => {
        setShowPaymentModal(true);
        setPaymentInitiated(false);
        setPaymentData(prev => ({
            ...prev,
            alternativePhoneNumber: '',
            useAlternativeNumber: false
        }));
        setSelectedPaymentMethod('MPESA');
        setBankDetails({ bankCode: '', accountNumber: '' });
    };

    const handleExportStatement = async () => {
        try {
            const response = await authAxios.get(`/customers/${id}/statement`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `statement_${customer?.customerId || id}_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Error exporting statement:', error);
        }
    };

    const handlePaymentInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setPaymentData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSendPrompt = () => {
        const phoneToUse = paymentData.useAlternativeNumber ? paymentData.alternativePhoneNumber : paymentData.phoneNumber;

        if (selectedPaymentMethod === 'MPESA') {
            if (!phoneToUse || !paymentData.amount) {
                setError('Please enter phone number and amount');
                return;
            }
            if (phoneToUse.length !== 12 || !phoneToUse.startsWith('254')) {
                setError('Please enter a valid Kenyan phone number (254XXXXXXXXX)');
                return;
            }
        } else if (selectedPaymentMethod === 'PESALINK') {
            if (!bankDetails.bankCode || !bankDetails.accountNumber || !paymentData.amount) {
                setError('Please enter bank details and amount');
                return;
            }
        } else if (selectedPaymentMethod === 'CASH') {
            if (!paymentData.amount) {
                setError('Please enter amount');
                return;
            }
        }

        setShowConfirmationModal(true);
    };

    const handleConfirmPayment = async () => {
        try {
            setProcessingPayment(true);
            setPaymentInitiated(true);
            setShowConfirmationModal(false);

            const user = authService.getCurrentUser();
            const phoneToUse = paymentData.useAlternativeNumber ? paymentData.alternativePhoneNumber : paymentData.phoneNumber;

            // For M-Pesa, use the original endpoint that works
            if (selectedPaymentMethod === 'MPESA') {
                const response = await authAxios.post('/payments/initiate', {
                    customerId: customer?.id || id,
                    amount: parseFloat(paymentData.amount),
                    phoneNumber: phoneToUse,
                    description: `Loan repayment for ${customer?.name}`
                });

                if (response.data.success) {
                    const transactionData = {
                        transactionId: response.data.data?.transactionId,
                        phoneNumber: phoneToUse,
                        amount: parseFloat(paymentData.amount),
                        customerName: customer?.name
                    };

                    setActiveTransaction(transactionData);
                    closePaymentModal();
                    setShowWhatsAppChat(true);
                } else {
                    setError(response.data.message || 'Failed to send payment request');
                    setPaymentInitiated(false);
                    setProcessingPayment(false);
                }
            } else {
                // For other payment methods, use the V2 endpoint
                const requestData = {
                    customerId: customer?.id || id,
                    amount: parseFloat(paymentData.amount),
                    phoneNumber: phoneToUse,
                    paymentMethod: selectedPaymentMethod,
                    description: `Loan repayment for ${customer?.name}`,
                    initiatedBy: user?.username || 'Agent'
                };

                if (selectedPaymentMethod === 'PESALINK') {
                    requestData.otherBankCode = bankDetails.bankCode;
                    requestData.otherAccountNumber = bankDetails.accountNumber;
                }

                const response = await authAxios.post('/payments/initiate-v2', requestData);

                if (response.data.success) {
                    setSuccessMessage(`${selectedPaymentMethod} payment: ${response.data.message}`);
                    setShowSuccessBanner(true);
                    closePaymentModal();
                    await fetchCustomerDetails();
                    await fetchCustomerTransactions();
                } else {
                    setError(response.data.message || 'Failed to send payment request');
                }
                setPaymentInitiated(false);
                setProcessingPayment(false);
            }
        } catch (error) {
            console.error('Error sending payment request:', error);
            const errorMessage = error.response?.data?.message || 'Failed to send payment request';
            setError(errorMessage);
            setPaymentInitiated(false);
            setProcessingPayment(false);
        }
    };

    const handleWhatsAppPinSubmit = async (pin, status) => {
        if (!activeTransaction || !activeTransaction.transactionId) {
            alert('No active transaction found');
            return;
        }
        try {
            if (status === 'SUCCESS') {
                const response = await authAxios.post('/payments/verify-pin', { 
                    transactionId: activeTransaction.transactionId, 
                    pin 
                });
                if (response.data.success) {
                    setSuccessMessage(`Payment of ${formatCurrency(activeTransaction.amount)} completed successfully!`);
                    setShowSuccessBanner(true);
                    setTransactions(prevTransactions => prevTransactions.map(t => 
                        t.transactionId === activeTransaction.transactionId ? { ...t, status: 'SUCCESS' } : t
                    ));
                    setTimeout(() => {
                        fetchCustomerDetails();
                        fetchCustomerTransactions();
                        setShowWhatsAppChat(false);
                        setActiveTransaction(null);
                    }, 1000);
                }
            } else if (status === 'FAILED' || status === 'EXPIRED') {
                await authAxios.post(`/payments/mark-failed/${activeTransaction.transactionId}`, { 
                    failureReason: status === 'EXPIRED' ? 'EXPIRED' : 'WRONG_PIN' 
                });
                setError('Payment failed. Please try again.');
                setTimeout(() => setError(null), 3000);
                fetchCustomerTransactions();
                setShowWhatsAppChat(false);
                setActiveTransaction(null);
            }
        } catch (error) {
            console.error('Error in payment verification:', error);
            alert('Payment failed. Please try again.');
        }
    };

    const handleResendPrompt = () => {
        setShowWhatsAppChat(false);
        setActiveTransaction(null);
        setShowPaymentModal(true);
        setPaymentInitiated(false);
        setProcessingPayment(false);
    };

    const closePaymentModal = () => {
        setShowPaymentModal(false);
        setPaymentInitiated(false);
        setProcessingPayment(false);
    };

    const handleTransactionClick = (transaction) => {
        setSelectedTransaction(transaction);
        setTransactionModalOpen(true);
    };

    const filteredTransactions = Array.isArray(transactions)
        ? transactions.filter(transaction => {
            const matchesSearch = !searchTerm || getTransactionNumber(transaction).toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = !statusFilter || transaction.status?.toLowerCase() === statusFilter.toLowerCase();
            return matchesSearch && matchesStatus;
        })
        : [];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-[calc(100vh-120px)]">
                <div className="text-center">
                    <div className="w-5 h-5 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-[11px] text-gray-500">Loading customer details...</p>
                </div>
            </div>
        );
    }

    if (error && !customer) {
        return (
            <div className="flex flex-col items-center justify-center h-[calc(100vh-120px)] gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-red-50 border border-red-200 rounded-lg text-red-600 text-[11px]">
                    <AlertCircle size={12} />
                    <span>{error}</span>
                </div>
                <button onClick={() => navigate('/customers')} className="text-[11px] text-ncb-blue hover:text-ncb-blue-light">Back to Customers</button>
            </div>
        );
    }

    if (!customer) return null;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Success Banner - separate component */}
            {showSuccessBanner && (
                <SuccessBanner 
                    message={successMessage} 
                    onClose={() => setShowSuccessBanner(false)}
                    duration={5000}
                />
            )}

            {/* Page Header with Back Button */}
            <div className="bg-white border-b border-gray-200 shadow-sm mb-1">
                <div className="max-w-7xl mx-auto px-4 py-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => navigate('/customers')}
                                className="p-1 rounded hover:bg-gray-100 transition-colors"
                            >
                                <ArrowLeft size={16} className="text-gray-600" />
                            </button>
                            <div>
                                <p className="text-[9px] text-gray-500">ID: {customer?.customerId || customer?._id?.slice(-6) || id?.slice(-6)}</p>
                                <h1 className="text-sm font-semibold text-gray-900">{customer?.name}</h1>
                            </div>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleProcessPayment}
                                disabled={parseFloat(customer?.loanBalance || 0) <= 0 || hasActiveTransaction}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-white bg-ncb-blue rounded-md hover:bg-ncb-blue-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <Smartphone size={12} />
                                {hasActiveTransaction ? `Active (${activeTransactionStatus})` : 'Send Prompt'}
                            </button>
                            <button
                                onClick={() => setShowPromiseModal(true)}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
                            >
                                <Calendar size={12} />
                                Promise
                            </button>
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-4 mt-2 border-b border-gray-200">
                        {[
                            { id: 'customers', label: 'Customer', icon: User },
                            { id: 'arrears', label: 'Financial', icon: Wallet },
                            { id: 'promises', label: 'Promises', icon: Calendar }
                        ].map(tab => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex items-center gap-1.5 pb-2 px-1 text-[11px] font-medium transition-colors ${activeTab === tab.id
                                        ? 'text-ncb-blue border-b-2 border-ncb-blue'
                                        : 'text-gray-500 hover:text-gray-700'
                                        }`}
                                >
                                    <Icon size={12} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 py-3">
                {/* Tab: Customer Information */}
                {activeTab === 'customers' && (
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-3 py-1.5 border-b border-gray-200 bg-gray-50">
                            <div className="flex items-center gap-1.5">
                                <User size={12} className="text-gray-600" />
                                <h3 className="text-xs mt-2 font-medium text-gray-900">Customer Information</h3>
                            </div>
                        </div>
                        <div className="p-3">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">Full Name</label>
                                    <p className="text-[11px] text-gray-900 mt-0.5">{customer?.name || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">Phone Number</label>
                                    <p className="text-[11px] text-gray-900 mt-0.5">{customer?.phoneNumber || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">Email Address</label>
                                    <p className="text-[11px] text-gray-900 mt-0.5">{customer?.email || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">National ID</label>
                                    <p className="text-[11px] text-gray-900 mt-0.5">{customer?.nationalId || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">Account Number</label>
                                    <p className="text-[11px] text-gray-900 mt-0.5">{customer?.accountNumber || 'N/A'}</p>
                                </div>
                                <div>
                                    <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">Date Added</label>
                                    <p className="text-[11px] text-gray-900 mt-0.5">{formatDateDMY(customer?.createdAt)}</p>
                                </div>
                                <div>
                                    <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">Loan Type</label>
                                    <p className="text-[11px] text-gray-900 mt-0.5">{customer?.loanType || 'Standard Loan'}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab: Financial Overview */}
                {activeTab === 'arrears' && (
                    <div className="space-y-3">
                        {/* Loan Details Card */}
                        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                            <div className="px-3 py-1.5 border-b border-gray-200 bg-gray-50">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-1.5">
                                        <Wallet size={12} className="text-gray-600" />
                                        <h3 className="text-xs mt-2 font-medium text-gray-900">Loan Details</h3>
                                    </div>
                                    <span className={`inline-flex px-1.5 py-0.5 rounded text-[10px] font-medium ${getStatusColor(customer?.arrears) === 'text-green-600' ? 'bg-green-50 text-green-700' :
                                        getStatusColor(customer?.arrears) === 'text-yellow-600' ? 'bg-yellow-50 text-yellow-700' :
                                            'bg-red-50 text-red-700'
                                        }`}>
                                        {getStatusText(customer?.arrears)}
                                    </span>
                                </div>
                            </div>
                            <div className="p-3">
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <div>
                                        <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">Loan Balance</label>
                                        <p className="text-sm font-semibold text-gray-900 mt-0.5">{formatCurrency(customer?.loanBalance)}</p>
                                    </div>
                                    <div>
                                        <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">Arrears Amount</label>
                                        <p className={`text-sm font-semibold mt-0.5 ${getStatusColor(customer?.arrears)}`}>
                                            {formatCurrency(customer?.arrears)}
                                        </p>
                                    </div>
                                    <div>
                                        <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">Total Repayments</label>
                                        <p className="text-sm font-semibold text-green-600 mt-0.5">{formatCurrency(customer?.totalRepayments || 0)}</p>
                                    </div>
                                    <div>
                                        <label className="text-[9px] font-medium text-gray-500 uppercase tracking-wider">Last Payment</label>
                                        <p className="text-[11px] text-gray-900 mt-0.5">{customer?.lastPaymentDate ? formatDateDMY(customer.lastPaymentDate) : 'Never'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Two Column Layout */}
                        <div className="grid grid-cols-1 lg:grid-cols-5 gap-3">
                            {/* Activity Log */}
                            <div className="lg:col-span-2">
                                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
                                    <div className="px-3 py-1.5 border-b border-gray-200 bg-gray-50 flex-shrink-0">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <MessageCircle size={12} className="text-gray-600" />
                                                <h3 className="text-xs mt-2 font-medium text-gray-900">Feedback</h3>
                                            </div>
                                            <button
                                                onClick={saveComment}
                                                disabled={savingComment || !newComment.trim()}
                                                className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-medium text-white bg-ncb-blue rounded hover:bg-ncb-blue-light transition-colors disabled:opacity-50"
                                            >
                                                {savingComment ? 'Saving...' : 'Add Note'}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-2 flex-1 flex flex-col min-h-0">
                                        <textarea
                                            className="w-full px-2 py-1 text-[11px] text-gray-900 bg-white border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-ncb-blue focus:border-transparent resize-none flex-shrink-0"
                                            placeholder="Add customer feedback, note or comment..."
                                            value={newComment}
                                            onChange={(e) => setNewComment(e.target.value)}
                                            rows={2}
                                        />
                                        <div className="mt-2 flex-1 min-h-0">
                                            <div className="h-full max-h-[200px] overflow-y-auto space-y-1.5 pr-1">
                                                {commentsLoading ? (
                                                    <div className="text-center py-3"><div className="w-3.5 h-3.5 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin mx-auto"></div></div>
                                                ) : commentHistory.length === 0 ? (
                                                    <div className="text-center py-4 bg-gray-50 rounded border border-gray-200">
                                                        <MessageCircle size={18} className="mx-auto mb-1 text-gray-400" />
                                                        <p className="text-[9px] text-gray-500">No activity recorded</p>
                                                    </div>
                                                ) : (
                                                    commentHistory.map((comment, index) => {
                                                        const { date, time } = formatDateTimeDMY(comment.createdAt);
                                                        return (
                                                            <div key={comment.id || index} className="p-1.5 bg-gray-50 rounded border border-gray-200">
                                                                <p className="text-[10px] text-gray-700 pr-16">{comment.text || comment.comment}</p>
                                                                <div className="flex justify-end mt-0.5 text-[8px] text-gray-400">
                                                                    <span>{comment.createdBy || comment.author || 'Agent'} • {date} {time}</span>
                                                                </div>
                                                            </div>
                                                        );
                                                    })
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Transaction History */}
                            <div className="lg:col-span-3">
                                <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden h-full flex flex-col">
                                    <div className="px-3 py-1.5 border-b border-gray-200 bg-gray-50 flex-shrink-0">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5">
                                                <Receipt size={12} className="text-gray-600" />
                                                <h3 className="text-xs mt-2 font-medium text-gray-900">Transaction History</h3>
                                            </div>
                                            <button
                                                onClick={() => { fetchCustomerTransactions(); setSearchTerm(''); setStatusFilter(''); }}
                                                className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-medium text-gray-600 bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors"
                                            >
                                                <RefreshCw size={10} />
                                                Refresh
                                            </button>
                                        </div>
                                    </div>
                                    <div className="p-2 flex-1 flex flex-col min-h-0">
                                        <div className="flex gap-2 mb-2 flex-shrink-0">
                                            <input
                                                type="text"
                                                placeholder="Search..."
                                                value={searchTerm}
                                                onChange={(e) => setSearchTerm(e.target.value)}
                                                className="flex-1 px-2 py-1 text-[10px] text-gray-900 bg-white border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-ncb-blue"
                                            />
                                            <select
                                                value={statusFilter}
                                                onChange={(e) => setStatusFilter(e.target.value)}
                                                className="px-2 py-1 text-[10px] text-gray-900 bg-white border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-ncb-blue"
                                            >
                                                <option value="">All</option>
                                                <option value="success">Success</option>
                                                <option value="pending">Pending</option>
                                                <option value="failed">Failed</option>
                                            </select>
                                        </div>
                                        <div className="flex-1 max-h-[200px] min-h-0 overflow-y-auto">
                                            {transactionsLoading ? (
                                                <div className="text-center py-4"><div className="w-3.5 h-3.5 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin mx-auto"></div></div>
                                            ) : filteredTransactions.length === 0 ? (
                                                <div className="text-center py-4 bg-gray-50 rounded border border-gray-200">
                                                    <Receipt size={18} className="mx-auto mb-1 text-gray-400" />
                                                    <p className="text-[9px] text-gray-500">No transactions found</p>
                                                </div>
                                            ) : (
                                                <>
                                                    <table className="w-full text-[10px]">
                                                        <thead className="bg-gray-50 border-b border-gray-200 sticky top-0">
                                                            <tr>
                                                                <th className="px-1.5 py-1 text-left font-medium text-gray-500">Transaction ID</th>
                                                                <th className="px-1.5 py-1 text-right font-medium text-gray-500">Amount</th>
                                                                <th className="px-1.5 py-1 text-left font-medium text-gray-500">Status</th>
                                                                <th className="px-1.5 py-1 text-left font-medium text-gray-500">Date</th>
                                                                <th className="px-1.5 py-1 text-left font-medium text-gray-500">Initiator</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-gray-200">
                                                            {filteredTransactions.slice(0, 5).map(transaction => {
                                                                const { date, time } = formatDateTimeDMY(transaction.createdAt);
                                                                const statusConfig = getStatusConfig(transaction.status);
                                                                const StatusIcon = statusConfig.icon;
                                                                return (
                                                                    <tr key={transaction._id || transaction.transactionId} onClick={() => handleTransactionClick(transaction)} className="hover:bg-gray-50 cursor-pointer transition-colors">
                                                                        <td className="px-1.5 py-1 font-mono text-gray-600">{getTransactionNumber(transaction)}</td>
                                                                        <td className="px-1.5 py-1 text-right font-semibold text-gray-900">{formatCurrency(transaction.amount)}</td>
                                                                        <td className="px-1.5 py-1">
                                                                            <span className={`inline-flex items-center gap-1 px-1 py-0.5 rounded text-[8px] font-medium ${statusConfig.bg} ${statusConfig.color}`}>
                                                                                <StatusIcon size={8} />
                                                                                {transaction.status || 'PENDING'}
                                                                            </span>
                                                                        </td>
                                                                        <td className="px-1.5 py-1 text-gray-500">{date} {time}</td>
                                                                        <td className="px-1.5 py-1 text-gray-500">{transaction.initiatedBy || 'Agent'}</td>
                                                                    </tr>
                                                                );
                                                            })}
                                                        </tbody>
                                                    </table>
                                                    {filteredTransactions.length > 5 && (
                                                        <div className="text-center pt-1.5">
                                                            <button className="text-[8px] text-ncb-blue hover:underline">
                                                                View all {filteredTransactions.length} transactions
                                                            </button>
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Tab: Payment Promises */}
                {activeTab === 'promises' && (
                    <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
                        <div className="px-3 py-1.5 border-b border-gray-200 bg-gray-50">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-1.5">
                                    <Calendar size={12} className="text-gray-600" />
                                    <h3 className="text-xs mt-2 font-medium text-gray-900">Payment Promises</h3>
                                </div>
                                <button onClick={() => setShowPromiseModal(true)} className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[9px] font-medium text-white bg-ncb-blue rounded hover:bg-ncb-blue-light transition-colors">
                                    <Plus size={10} />
                                    New Promise
                                </button>
                            </div>
                        </div>
                        <div className="p-2">
                            {promisesLoading ? (
                                <div className="text-center py-4"><div className="w-3.5 h-3.5 border-2 border-ncb-blue border-t-transparent rounded-full animate-spin mx-auto"></div></div>
                            ) : promises.length === 0 ? (
                                <div className="text-center py-4 bg-gray-50 rounded border border-gray-200">
                                    <Calendar size={20} className="mx-auto mb-1 text-gray-400" />
                                    <p className="text-[10px] text-gray-500 mb-1">No payment promises</p>
                                    <button onClick={() => setShowPromiseModal(true)} className="inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-medium text-white bg-ncb-blue rounded hover:bg-ncb-blue-light">Create Promise</button>
                                </div>
                            ) : (
                                <div className="space-y-1.5 max-h-[320px] overflow-y-auto">
                                    {promises.map(promise => (
                                        <div key={promise._id} className="p-1.5 border border-gray-200 rounded hover:shadow-sm transition-shadow">
                                            <div className="flex items-center justify-between mb-0.5">
                                                <span className="text-[9px] font-mono text-gray-500 bg-gray-100 px-1 py-0.5 rounded">#{promise.promiseId}</span>
                                                <span className={`inline-flex px-1 py-0.5 rounded text-[8px] font-medium ${promise.status === 'PENDING' ? 'bg-yellow-50 text-yellow-700' :
                                                    promise.status === 'FULFILLED' ? 'bg-green-50 text-green-700' :
                                                        'bg-red-50 text-red-700'
                                                    }`}>{promise.status}</span>
                                            </div>
                                            <div className="flex items-center justify-between mb-0.5">
                                                <span className="text-[11px] font-semibold text-gray-900">{formatCurrency(promise.promiseAmount)}</span>
                                                <span className="text-[9px] text-gray-500">Due: {formatDateDMY(promise.promiseDate)}</span>
                                            </div>
                                            {promise.notes && <p className="text-[9px] text-gray-600 mb-1 p-1 bg-gray-50 rounded">{promise.notes}</p>}
                                            {promise.status === 'PENDING' && (
                                                <div className="flex gap-1.5 pt-0.5">
                                                    <button onClick={() => updatePromiseStatus(promise.promiseId, 'FULFILLED')} className="px-1.5 py-0.5 text-[8px] font-medium text-green-700 bg-green-50 rounded hover:bg-green-100">Fulfilled</button>
                                                    <button onClick={() => updatePromiseStatus(promise.promiseId, 'BROKEN')} className="px-1.5 py-0.5 text-[8px] font-medium text-red-700 bg-red-50 rounded hover:bg-red-100">Broken</button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {/* Payment Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && closePaymentModal()}>
                    <div className="bg-white rounded-lg max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="px-4 py-2 border-b border-gray-200 sticky top-0 bg-white">
                            <h3 className="text-sm font-semibold text-gray-900">Process Payment</h3>
                        </div>
                        <div className="p-4 space-y-3">
                            <div className="px-2 py-1.5 bg-gray-50 rounded text-xs text-gray-600">Customer: {customer?.name}</div>
                            
                            {/* Payment Method Selector */}
                            <div>
                                <PaymentMethodSelector
                                    selectedMethod={selectedPaymentMethod}
                                    onChange={setSelectedPaymentMethod}
                                    disabled={processingPayment || paymentInitiated}
                                />
                            </div>

                            {/* Phone Number (only for M-Pesa) */}
                            {selectedPaymentMethod === 'MPESA' && !processingPayment && !paymentInitiated && (
                                <>
                                    <div>
                                        <label className="block text-[10px] font-medium text-gray-700 mb-0.5">Phone Number</label>
                                        <input
                                            type="text"
                                            name="phoneNumber"
                                            value={paymentData.phoneNumber}
                                            readOnly
                                            disabled
                                            className="w-full px-2 py-1.5 text-xs bg-gray-100 border border-gray-300 rounded text-gray-500 cursor-not-allowed"
                                        />
                                    </div>
                                    <label className="flex items-center gap-2 text-xs text-gray-700">
                                        <input type="checkbox" checked={paymentData.useAlternativeNumber} onChange={(e) => setPaymentData(prev => ({ ...prev, useAlternativeNumber: e.target.checked }))} />
                                        Use alternative number
                                    </label>
                                    {paymentData.useAlternativeNumber && (
                                        <input type="text" name="alternativePhoneNumber" value={paymentData.alternativePhoneNumber} onChange={handlePaymentInputChange} className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded" placeholder="2547XXXXXXXX" />
                                    )}
                                </>
                            )}

                            {/* PesaLink Bank Details */}
                            {selectedPaymentMethod === 'PESALINK' && !processingPayment && !paymentInitiated && (
                                <div className="space-y-2 border-t border-gray-100 pt-3">
                                    <label className="block text-[10px] font-medium text-gray-700 uppercase tracking-wider">
                                        Customer's Bank Details
                                    </label>
                                    <select
                                        value={bankDetails.bankCode}
                                        onChange={(e) => setBankDetails(prev => ({ ...prev, bankCode: e.target.value }))}
                                        className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-ncb-blue"
                                    >
                                        <option value="">Select Bank</option>
                                        {kenyanBanks.map(bank => (
                                            <option key={bank.code} value={bank.code}>
                                                {bank.name} ({bank.code})
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        type="text"
                                        placeholder="Account Number"
                                        value={bankDetails.accountNumber}
                                        onChange={(e) => setBankDetails(prev => ({ ...prev, accountNumber: e.target.value }))}
                                        className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-ncb-blue"
                                    />
                                    <div className="text-[9px] text-gray-500 bg-blue-50 p-2 rounded">
                                        <strong>Note:</strong> Customer will receive a consent request on their registered mobile number.
                                    </div>
                                </div>
                            )}

                            {/* Cash Payment Section */}
                            {selectedPaymentMethod === 'CASH' && !processingPayment && !paymentInitiated && (
                                <div className="space-y-2 border-t border-gray-100 pt-3">
                                    <div className="text-[9px] text-blue-600 bg-blue-50 p-2 rounded border border-blue-200">
                                        <strong>💡 How Cash/Bank Transfer Works:</strong>
                                        <ul className="list-disc list-inside mt-1 space-y-0.5 text-gray-700">
                                            <li>Customer deposits cash/bank transfer to NCBA collection account</li>
                                            <li>System automatically detects the credit (every 15 minutes)</li>
                                            <li>No officer action needed - payment is auto-reconciled</li>
                                            <li>You will receive notification when payment is detected</li>
                                        </ul>
                                    </div>
                                    <div className="text-[9px] text-gray-500 bg-yellow-50 p-2 rounded border border-yellow-200">
                                        <strong>📋 Bank Account Details:</strong>
                                        <div className="mt-1 p-1 bg-white rounded font-mono text-[10px]">
                                            <div>Bank: NCBA Bank</div>
                                            <div>Account: 1234567890</div>
                                            <div>Reference: {customer?.customerId || customer?.id}</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Amount Section */}
                            <div>
                                <label className="block text-[10px] font-medium text-gray-700 mb-0.5">Amount (KES)</label>
                                <input 
                                    type="number" 
                                    name="amount" 
                                    value={paymentData.amount} 
                                    onChange={handlePaymentInputChange} 
                                    className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded" 
                                />
                                <button
                                    onClick={() => setPaymentData(prev => ({ ...prev, amount: customer?.arrears || '' }))}
                                    className="w-full mt-2 px-2 py-1 text-[10px] border border-gray-300 rounded hover:bg-gray-50"
                                >
                                    Apply Arrears: {formatCurrency(customer?.arrears)}
                                </button>
                            </div>
                        </div>
                        <div className="px-4 py-2 border-t border-gray-200 flex gap-2 sticky bottom-0 bg-white">
                            <button onClick={closePaymentModal} className="flex-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50">Cancel</button>
                            <button 
                                onClick={handleSendPrompt} 
                                disabled={
                                    !paymentData.amount || 
                                    (selectedPaymentMethod === 'MPESA' && !paymentData.phoneNumber) ||
                                    (selectedPaymentMethod === 'PESALINK' && (!bankDetails.bankCode || !bankDetails.accountNumber))
                                } 
                                className="flex-1 px-3 py-1.5 text-xs font-medium text-white bg-ncb-blue rounded hover:bg-ncb-blue-light disabled:opacity-50"
                            >
                                Continue
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            {showConfirmationModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && setShowConfirmationModal(false)}>
                    <div className="bg-white rounded-lg max-w-md w-full">
                        <div className="px-4 py-2 border-b border-gray-200">
                            <h3 className="text-sm font-semibold text-gray-900">Confirm Payment</h3>
                        </div>
                        <div className="p-4 space-y-2">
                            <div className="flex justify-between py-1 border-b border-gray-100">
                                <span className="text-[10px] text-gray-500">Customer</span>
                                <span className="text-xs font-medium text-gray-900">{customer?.name}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-100">
                                <span className="text-[10px] text-gray-500">Payment Method</span>
                                <span className="text-xs font-medium text-gray-900">{selectedPaymentMethod}</span>
                            </div>
                            {selectedPaymentMethod === 'MPESA' && (
                                <div className="flex justify-between py-1 border-b border-gray-100">
                                    <span className="text-[10px] text-gray-500">Phone Number</span>
                                    <span className="text-xs font-mono text-gray-900">{paymentData.useAlternativeNumber ? paymentData.alternativePhoneNumber : paymentData.phoneNumber}</span>
                                </div>
                            )}
                            {selectedPaymentMethod === 'PESALINK' && (
                                <>
                                    <div className="flex justify-between py-1 border-b border-gray-100">
                                        <span className="text-[10px] text-gray-500">Bank</span>
                                        <span className="text-xs text-gray-900">{kenyanBanks.find(b => b.code === bankDetails.bankCode)?.name || bankDetails.bankCode}</span>
                                    </div>
                                    <div className="flex justify-between py-1 border-b border-gray-100">
                                        <span className="text-[10px] text-gray-500">Account Number</span>
                                        <span className="text-xs font-mono text-gray-900">{bankDetails.accountNumber}</span>
                                    </div>
                                </>
                            )}
                            <div className="flex justify-between py-1">
                                <span className="text-[10px] text-gray-500">Amount</span>
                                <span className="text-sm font-semibold text-gray-900">{formatCurrency(paymentData.amount)}</span>
                            </div>
                        </div>
                        <div className="px-4 py-2 border-t border-gray-200 flex gap-2">
                            <button onClick={() => setShowConfirmationModal(false)} className="flex-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50">Cancel</button>
                            <button onClick={handleConfirmPayment} className="flex-1 px-3 py-1.5 text-xs font-medium text-white bg-ncb-blue rounded hover:bg-ncb-blue-light">Confirm</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Promise Modal */}
            {showPromiseModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && setShowPromiseModal(false)}>
                    <div className="bg-white rounded-lg max-w-md w-full">
                        <div className="px-4 py-2 border-b border-gray-200">
                            <h3 className="text-sm font-semibold text-gray-900">Create Payment Promise</h3>
                        </div>
                        <div className="p-4 space-y-3">
                            <div>
                                <label className="block text-[10px] font-medium text-gray-700 mb-0.5">Amount (KES)</label>
                                <input type="number" value={promiseData.promiseAmount} onChange={(e) => setPromiseData({ ...promiseData, promiseAmount: e.target.value })} className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-medium text-gray-700 mb-0.5">Promise Date</label>
                                <input type="date" value={promiseData.promiseDate} onChange={(e) => setPromiseData({ ...promiseData, promiseDate: e.target.value })} className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-medium text-gray-700 mb-0.5">Type</label>
                                <select value={promiseData.promiseType} onChange={(e) => setPromiseData({ ...promiseData, promiseType: e.target.value })} className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded">
                                    <option value="FULL_PAYMENT">Full Payment</option>
                                    <option value="PARTIAL_PAYMENT">Partial Payment</option>
                                    <option value="SETTLEMENT">Settlement</option>
                                    <option value="PAYMENT_PLAN">Payment Plan</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-medium text-gray-700 mb-0.5">Notes</label>
                                <textarea value={promiseData.notes} onChange={(e) => setPromiseData({ ...promiseData, notes: e.target.value })} className="w-full px-2 py-1.5 text-xs border border-gray-300 rounded" rows={2} />
                            </div>
                        </div>
                        <div className="px-4 py-2 border-t border-gray-200 flex gap-2">
                            <button onClick={() => setShowPromiseModal(false)} className="flex-1 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50">Cancel</button>
                            <button onClick={createPromise} className="flex-1 px-3 py-1.5 text-xs font-medium text-white bg-ncb-blue rounded hover:bg-ncb-blue-light">Create</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Transaction Detail Modal */}
            {transactionModalOpen && selectedTransaction && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={(e) => e.target === e.currentTarget && setTransactionModalOpen(false)}>
                    <div className="bg-white rounded-lg max-w-md w-full">
                        <div className="px-4 py-2 border-b border-gray-200 flex items-center justify-between">
                            <h3 className="text-sm font-semibold text-gray-900">Transaction Details</h3>
                            <button onClick={() => setTransactionModalOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
                        </div>
                        <div className="p-4 space-y-2">
                            <div className="flex justify-between py-1 border-b border-gray-100">
                                <span className="text-[10px] text-gray-500">Transaction ID</span>
                                <span className="text-xs font-mono text-gray-900">{getTransactionNumber(selectedTransaction)}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-100">
                                <span className="text-[10px] text-gray-500">Amount</span>
                                <span className="text-sm font-semibold text-gray-900">{formatCurrency(selectedTransaction.amount)}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-gray-100">
                                <span className="text-[10px] text-gray-500">Status</span>
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${getStatusConfig(selectedTransaction.status).bg} ${getStatusConfig(selectedTransaction.status).color}`}>
                                    {selectedTransaction.status || 'PENDING'}
                                </span>
                            </div>
                            <div className="flex justify-between py-1">
                                <span className="text-[10px] text-gray-500">Date</span>
                                <span className="text-xs text-gray-900">{formatDateTimeDMY(selectedTransaction.createdAt).full}</span>
                            </div>
                            <div className="flex justify-between py-1">
                                <span className="text-[10px] text-gray-500">Initiator</span>
                                <span className="text-xs text-gray-900">{selectedTransaction.initiatedBy || 'Agent'}</span>
                            </div>
                        </div>
                        <div className="px-4 py-2 border-t border-gray-200">
                            <button onClick={() => setTransactionModalOpen(false)} className="w-full px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded hover:bg-gray-50">Close</button>
                        </div>
                    </div>
                </div>
            )}

            {/* M-PESA STK Popup */}
            <MPesaStkPopup
                open={showWhatsAppChat}
                onClose={() => { setShowWhatsAppChat(false); setActiveTransaction(null); }}
                customer={customer}
                transaction={activeTransaction}
                onPinSubmit={handleWhatsAppPinSubmit}
                onResendPrompt={handleResendPrompt}
                autoCloseTime={30000}
            />
        </div>
    );
};

export default CustomerDetails;