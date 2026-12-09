import api from "./api";
import type {
    NotificationResponse,
    UnreadCountResponse
} from "../types/notification";

const notificationService = {
    getMyNotifications: async (): Promise<NotificationResponse[]> => {
        const response = await api.get<NotificationResponse[]>(
            "/Notifications/GetMyNotifications"
        );

        return response.data;
    },

    getUnreadCount: async (): Promise<number> => {
        const response = await api.get<UnreadCountResponse>(
            "/Notifications/GetUnreadCount"
        );

        return response.data.unreadCount;
    },

    markAsRead: async (id: number): Promise<void> => {
        await api.put(`/Notifications/MarkAsRead/${id}`);
    },

    markAllAsRead: async (): Promise<void> => {
        await api.put("/Notifications/MarkAllAsRead");
    },

    deleteNotification: async (id: number): Promise<void> => {
        await api.delete(`/Notifications/DeleteNotification/${id}`);
    }
};

export default notificationService;
