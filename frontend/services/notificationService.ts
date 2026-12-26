
import api from "@/lib/axios";

import type {
    AppNotification,
    GetNotificationsResponse,
} from "@/types/notification";

// GET ALL NOTIFICATIONS
export const getNotifications = async (
    page = 1,
    limit = 10
): Promise<GetNotificationsResponse> => {
    const response = await api.get("/notifications", {
        params: { page, limit },
    });

    return response.data.data;
};

// GET UNREAD NOTIFICATION COUNT
export const getUnreadNotificationCount = async (): Promise<number> => {
    const response = await api.get("/notifications/unread-count");

    return response.data.data.unreadCount;
};

// MARK ONE NOTIFICATION AS READ
export const markNotificationAsRead = async (
    notificationId: string
): Promise<AppNotification> => {
    const response = await api.patch(
        `/notifications/${notificationId}/read`
    );

    return response.data.data;
};

// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async (): Promise<void> => {
    await api.patch("/notifications/read-all");
};
