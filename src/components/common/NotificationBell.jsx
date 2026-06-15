import React, { useState, useEffect, useRef } from 'react';
import { Bell, Check, Archive, AlertCircle, UserPlus, CreditCard, Calendar, X, Activity, TrendingUp, Users, Zap, Target, BarChart3, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import notificationService from '../../services/notificationService';
import { formatDistanceToNow, format } from 'date-fns';

const NotificationBell = () => {
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('all');
    const [notifications, setNotifications] = useState({ 
        unreadNotifications: [], 
        recentNotifications: [], 
        unreadCount: 0 
    });
    const [loading, setLoading] = useState(false);
    const dropdownRef = useRef(null);
    const tabsContainerRef = useRef(null);

    useEffect(() => {
        fetchNotifications();
        const interval = setInterval(fetchUnreadCount, 30000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchNotifications = async () => {
        setLoading(true);
        try {
            const response = await notificationService.getNotifications(20);
            if (response.success) {
                setNotifications(response.data);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchUnreadCount = async () => {
        try {
            const count = await notificationService.getUnreadCount();
            setNotifications(prev => ({ ...prev, unreadCount: count }));
        } catch (error) {
            console.error('Failed to fetch unread count:', error);
        }
    };

    const handleMarkAsRead = async (notificationId, markAll = false) => {
        try {
            await notificationService.markAsRead(markAll ? [] : [notificationId], markAll);
            await fetchNotifications();
            await fetchUnreadCount();
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    };

    const handleArchive = async (notificationId) => {
        try {
            await notificationService.archiveNotification(notificationId);
            await fetchNotifications();
            await fetchUnreadCount();
        } catch (error) {
            console.error('Failed to archive notification:', error);
        }
    };

    const handleNotificationClick = (notification) => {
        // Mark as read when clicked
        if (!notification.isRead) {
            handleMarkAsRead(notification.id);
        }
        
        setIsOpen(false);
        
        // Navigate based on notification type
        if (notification.type === 'PaymentReceived' && notification.relatedEntityId) {
            // Navigate to customer details with financial tab active
            navigate(`/customers/${notification.relatedEntityId}?activeTab=arrears`);
        } else if ((notification.type === 'PromiseDue' || notification.type === 'PromiseOverdue') && notification.relatedEntityId) {
            // Navigate to customer details with promises tab active
            navigate(`/customers/${notification.relatedEntityId}?activeTab=promises`);
        } else if (notification.type === 'NewCustomerAssignment' && notification.relatedEntityId) {
            // Navigate to customer details
            navigate(`/customers/${notification.relatedEntityId}`);
        }
    };

    const getFilteredNotifications = () => {
        const all = [...notifications.unreadNotifications, ...notifications.recentNotifications];
        
        // Deduplicate notifications by ID
        const uniqueNotifications = Array.from(
            new Map(all.map(n => [n.id, n])).values()
        );
        
        switch(activeTab) {
            case 'transactions':
                // Only show successful transactions (PaymentReceived type)
                return uniqueNotifications.filter(n => n.type === 'PaymentReceived');
            case 'promises':
                return uniqueNotifications.filter(n => n.type === 'PromiseDue' || n.type === 'PromiseOverdue' || n.type === 'PromiseFulfilled' || n.type === 'PromiseBroken');
            default: // 'all' - includes everything including system notifications
                return uniqueNotifications;
        }
    };

    const getIcon = (type, priority) => {
        switch (type) {
            // Officer notifications
            case 'PromiseDue':
                return <Calendar size={16} className="text-yellow-500" />;
            case 'PromiseOverdue':
                return <Calendar size={16} className="text-red-500" />;
            case 'PromiseFulfilled':
                return <Check size={16} className="text-green-500" />;
            case 'PromiseBroken':
                return <AlertCircle size={16} className="text-red-500" />;
            case 'NewCustomerAssignment':
                return <UserPlus size={16} className="text-blue-500" />;
            case 'PaymentReceived':
                return <CreditCard size={16} className="text-green-500" />;
            
            // Supervisor - Team Performance
            case 'CollectionMilestoneReached':
                return <TrendingUp size={16} className="text-green-500" />;
            case 'TopPerformerAlert':
                return <Target size={16} className="text-blue-600" />;
            case 'LowPerformanceWarning':
                return <AlertCircle size={16} className="text-red-500" />;
            
            // Supervisor - Officer Activity
            case 'NewOfficerAssignment':
                return <UserPlus size={16} className="text-blue-500" />;
            case 'OfficerInactivity':
                return <Zap size={16} className="text-orange-500" />;
            case 'PromiseFulfillmentRateAlert':
                return <BarChart3 size={16} className="text-purple-500" />;
            
            // Supervisor - Customer Portfolio
            case 'HighRiskCustomersAlert':
                return <AlertCircle size={16} className="text-red-600" />;
            case 'BulkAssignmentCompleted':
                return <Users size={16} className="text-blue-500" />;
            case 'LargePaymentReceived':
                return <CreditCard size={16} className="text-green-600" />;
            
            // Supervisor - System & Reports
            case 'ReportGenerationCompleted':
                return <BarChart3 size={16} className="text-indigo-500" />;
            case 'ExportCompleted':
                return <Download size={16} className="text-teal-500" />;
            
            default:
                return <Activity size={16} className="text-gray-500" />;
        }
    };

    const getTabCount = (tab) => {
        const all = [...notifications.unreadNotifications, ...notifications.recentNotifications];
        
        // Deduplicate notifications by ID
        const uniqueNotifications = Array.from(
            new Map(all.map(n => [n.id, n])).values()
        );
        
        switch(tab) {
            case 'all': return uniqueNotifications.length;
            case 'transactions': return uniqueNotifications.filter(n => n.type === 'PaymentReceived').length;
            case 'promises': return uniqueNotifications.filter(n => n.type === 'PromiseDue' || n.type === 'PromiseOverdue' || n.type === 'PromiseFulfilled' || n.type === 'PromiseBroken').length;
            default: return 0;
        }
    };

    const filteredNotifications = getFilteredNotifications();

    const tabs = [
        { id: 'all', label: 'All', icon: Activity },
        { id: 'transactions', label: 'Transactions', icon: CreditCard },
        { id: 'promises', label: 'Promises', icon: Calendar }
    ];

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => {
                    setIsOpen(!isOpen);
                    if (!isOpen) fetchNotifications();
                }}
                className="relative p-2 text-gray-600 hover:text-[#3AB3E5] transition-colors duration-200 rounded-lg hover:bg-gray-100"
            >
                <Bell size={20} />
                {notifications.unreadCount > 0 && (
                    <span className="absolute top-0 right-0 transform translate-x-1/2 -translate-y-1/2 bg-red-500 text-white text-[10px] font-medium rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
                        {notifications.unreadCount > 99 ? '99+' : notifications.unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-2 w-[420px] bg-white rounded-xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                    {/* Header */}
                    <div className="px-5 py-4 border-b border-gray-100">
                        <div className="flex justify-between items-center">
                            <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
                            <button 
                                onClick={() => setIsOpen(false)}
                                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X size={18} className="text-gray-500" />
                            </button>
                        </div>
                    </div>

                    {/* Scrollable Tabs */}
                    <div className="relative border-b border-gray-100">
                        <div 
                            ref={tabsContainerRef}
                            className="flex gap-1 px-4 pt-3 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100"
                            style={{ 
                                scrollbarWidth: 'thin',
                                WebkitOverflowScrolling: 'touch'
                            }}
                        >
                            {tabs.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`
                                        relative px-3 py-2 text-sm font-medium transition-all duration-200 flex items-center gap-1.5
                                        whitespace-nowrap
                                        ${activeTab === tab.id 
                                            ? 'text-[#3AB3E5]' 
                                            : 'text-gray-500 hover:text-gray-700'
                                        }
                                    `}
                                >
                                    <tab.icon size={14} />
                                    <span>{tab.label}</span>
                                    {getTabCount(tab.id) > 0 && (
                                        <span className={`
                                            ml-1 px-1.5 py-0.5 text-xs rounded-full
                                            ${activeTab === tab.id 
                                                ? 'bg-[#3AB3E5]/10 text-[#3AB3E5]' 
                                                : 'bg-gray-100 text-gray-600'
                                            }
                                        `}>
                                            {getTabCount(tab.id)}
                                        </span>
                                    )}
                                    {activeTab === tab.id && (
                                        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#3AB3E5] rounded-full"></div>
                                    )}
                                </button>
                            ))}
                        </div>
                        {/* Gradient indicators for scroll */}
                        <div className="absolute left-0 top-0 bottom-0 w-8 bg-gradient-to-r from-white to-transparent pointer-events-none"></div>
                        <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-l from-white to-transparent pointer-events-none"></div>
                    </div>

                    {/* Notification List */}
                    <div className="max-h-[480px] overflow-y-auto">
                        {loading ? (
                            <div className="p-8 text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#3AB3E5] border-t-transparent mx-auto"></div>
                                <p className="text-xs text-gray-500 mt-3">Loading notifications...</p>
                            </div>
                        ) : filteredNotifications.length === 0 ? (
                            <div className="p-12 text-center">
                                <Bell size={40} className="mx-auto mb-3 text-gray-300" />
                                <p className="text-sm text-gray-500">No notifications</p>
                                <p className="text-xs text-gray-400 mt-1">You're all caught up!</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-gray-50">
                                {filteredNotifications.map((notif, index) => (
                                    <NotificationItem
                                        key={notif.id}
                                        notification={notif}
                                        onMarkAsRead={handleMarkAsRead}
                                        onArchive={handleArchive}
                                        getIcon={getIcon}
                                        onClick={handleNotificationClick}
                                        isLast={index === filteredNotifications.length - 1}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="px-4 py-3 bg-gray-50/50 border-t border-gray-100">
                        <button
                            onClick={() => handleMarkAsRead(null, true)}
                            className="text-xs text-[#3AB3E5] hover:text-[#392030] w-full text-center font-medium transition-colors"
                        >
                            Mark all as read
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const NotificationItem = ({ notification, onMarkAsRead, onArchive, getIcon, onClick, isLast }) => {
    const [isHovered, setIsHovered] = useState(false);

    const getTimeAgo = () => {
        try {
            const utcDate = new Date(notification.createdAt);
            // Add 3 hours for Kenyan time (UTC+3)
            const kenyaDate = new Date(utcDate.getTime() + (3 * 60 * 60 * 1000));
            
            // Show exact time for transactions (PaymentReceived)
            if (notification.type === 'PaymentReceived') {
                const day = String(kenyaDate.getDate()).padStart(2, '0');
                const month = String(kenyaDate.getMonth() + 1).padStart(2, '0');
                const year = kenyaDate.getFullYear();
                const hours = String(kenyaDate.getHours()).padStart(2, '0');
                const minutes = String(kenyaDate.getMinutes()).padStart(2, '0');
                return `${day}/${month}/${year} ${hours}:${minutes}`;
            }
            // Show relative time for promises and other notifications
            return formatDistanceToNow(kenyaDate, { addSuffix: true });
        } catch {
            return 'recently';
        }
    };

    const getPriorityBadge = () => {
        if (notification.priority === 'Urgent') {
            return (
                <span className="ml-2 px-1.5 py-0.5 bg-red-100 text-red-600 text-[9px] font-medium rounded">
                    Urgent
                </span>
            );
        }
        if (notification.priority === 'High') {
            return (
                <span className="ml-2 px-1.5 py-0.5 bg-orange-100 text-orange-600 text-[9px] font-medium rounded">
                    High
                </span>
            );
        }
        return null;
    };

    const getStatusBadge = () => {
        // Officer notifications
        if (notification.type === 'PaymentReceived') {
            return <span className="ml-2 px-1.5 py-0.5 bg-green-100 text-green-600 text-[9px] font-medium rounded">Success</span>;
        }
        if (notification.type === 'PromiseDue') {
            return <span className="ml-2 px-1.5 py-0.5 bg-yellow-100 text-yellow-600 text-[9px] font-medium rounded">Due Soon</span>;
        }
        if (notification.type === 'PromiseOverdue') {
            return <span className="ml-2 px-1.5 py-0.5 bg-red-100 text-red-600 text-[9px] font-medium rounded">Overdue</span>;
        }
        
        // Supervisor - Team Performance
        if (notification.type === 'CollectionMilestoneReached') {
            return <span className="ml-2 px-1.5 py-0.5 bg-green-100 text-green-600 text-[9px] font-medium rounded">Milestone</span>;
        }
        if (notification.type === 'TopPerformerAlert') {
            return <span className="ml-2 px-1.5 py-0.5 bg-blue-100 text-blue-600 text-[9px] font-medium rounded">Top Performer</span>;
        }
        if (notification.type === 'LowPerformanceWarning') {
            return <span className="ml-2 px-1.5 py-0.5 bg-red-100 text-red-600 text-[9px] font-medium rounded">Warning</span>;
        }
        
        // Supervisor - Officer Activity
        if (notification.type === 'OfficerInactivity') {
            return <span className="ml-2 px-1.5 py-0.5 bg-orange-100 text-orange-600 text-[9px] font-medium rounded">Inactive</span>;
        }
        if (notification.type === 'PromiseFulfillmentRateAlert') {
            return <span className="ml-2 px-1.5 py-0.5 bg-purple-100 text-purple-600 text-[9px] font-medium rounded">Rate Alert</span>;
        }
        
        // Supervisor - Customer Portfolio
        if (notification.type === 'HighRiskCustomersAlert') {
            return <span className="ml-2 px-1.5 py-0.5 bg-red-100 text-red-600 text-[9px] font-medium rounded">High Risk</span>;
        }
        if (notification.type === 'BulkAssignmentCompleted') {
            return <span className="ml-2 px-1.5 py-0.5 bg-blue-100 text-blue-600 text-[9px] font-medium rounded">Bulk</span>;
        }
        if (notification.type === 'LargePaymentReceived') {
            return <span className="ml-2 px-1.5 py-0.5 bg-green-100 text-green-600 text-[9px] font-medium rounded">Large Payment</span>;
        }
        
        // Supervisor - System & Reports
        if (notification.type === 'ReportGenerationCompleted') {
            return <span className="ml-2 px-1.5 py-0.5 bg-indigo-100 text-indigo-600 text-[9px] font-medium rounded">Report Ready</span>;
        }
        if (notification.type === 'ExportCompleted') {
            return <span className="ml-2 px-1.5 py-0.5 bg-teal-100 text-teal-600 text-[9px] font-medium rounded">Exported</span>;
        }
        
        return null;
    };

    return (
        <div 
            className={`
                group relative px-5 py-3 transition-all duration-150 hover:bg-gray-50 cursor-pointer
                ${!notification.isRead ? 'bg-blue-50/20' : ''}
                ${!isLast ? 'border-b border-gray-50' : ''}
            `}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            onClick={() => onClick(notification)}
        >
            <div className="flex gap-3">
                {/* Icon Circle - Same styling for all tabs */}
                <div className={`
                    flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                    ${!notification.isRead ? 'bg-[#3AB3E5]/10' : 'bg-gray-100'}
                `}>
                    {getIcon(notification.type, notification.priority)}
                </div>
                
                {/* Content - Same styling for all tabs */}
                <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start gap-2">
                        <div className="flex items-center flex-wrap gap-1">
                            <p className={`text-sm font-medium leading-tight ${
                                !notification.isRead ? 'text-gray-900' : 'text-gray-700'
                            }`}>
                                {notification.title}
                            </p>
                            {getPriorityBadge()}
                            {getStatusBadge()}
                        </div>
                        <span className="text-[11px] text-gray-400 flex-shrink-0 whitespace-nowrap">
                            {getTimeAgo()}
                        </span>
                    </div>
                    
                    <p className="text-xs text-gray-500 leading-relaxed mt-1">
                        {notification.message}
                    </p>
                </div>

                {/* Hover Actions - Same styling for all tabs */}
                {isHovered && (
                    <div className="flex-shrink-0 flex gap-1" onClick={(e) => e.stopPropagation()}>
                        {!notification.isRead && (
                            <button
                                onClick={() => onMarkAsRead(notification.id)}
                                className="p-1.5 rounded-lg hover:bg-green-100 transition-colors"
                                title="Mark as read"
                            >
                                <Check size={14} className="text-green-600" />
                            </button>
                        )}
                        <button
                            onClick={() => onArchive(notification.id)}
                            className="p-1.5 rounded-lg hover:bg-gray-200 transition-colors"
                            title="Archive"
                        >
                            <Archive size={14} className="text-gray-500" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationBell;