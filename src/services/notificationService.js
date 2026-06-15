// src/services/notificationService.js
import api from './api';

const notificationService = {
    // Get all notifications for current user
    getNotifications: async (limit = 50) => {
        try {
            const response = await api.get(`/notifications?limit=${limit}`);
            return response.data;
        } catch (error) {
            console.error('Error fetching notifications:', error);
            throw error;
        }
    },

    // Get unread count
    getUnreadCount: async () => {
        try {
            const response = await api.get('/notifications/unread-count');
            return response.data.data.unreadCount;
        } catch (error) {
            console.error('Error fetching unread count:', error);
            return 0;
        }
    },

    // Mark notifications as read
    markAsRead: async (notificationIds, markAll = false) => {
        try {
            const response = await api.post('/notifications/mark-read', {
                notificationIds,
                markAll
            });
            return response.data;
        } catch (error) {
            console.error('Error marking notifications as read:', error);
            throw error;
        }
    },

    // Archive a notification
    archiveNotification: async (notificationId) => {
        try {
            const response = await api.post(`/notifications/${notificationId}/archive`);
            return response.data;
        } catch (error) {
            console.error('Error archiving notification:', error);
            throw error;
        }
    }
};

export default notificationService;