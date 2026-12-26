
export interface NotificationReminder {
    _id: string;
    customerName: string;
    customerPhone: string;
    reminderDate: string;
    note: string;
    status: "pending" | "completed" | "cancelled";
}

export interface AppNotification {
    _id: string;
    type: "FOLLOW_UP_REMINDER";
    title: string;
    message: string;
    reminderId: NotificationReminder | string;
    read: boolean;
    readAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface NotificationPagination {
    currentPage: number;
    limit: number;
    totalNotifications: number;
    totalPages: number;
}

export interface GetNotificationsResponse {
    notifications: AppNotification[];
    unreadCount: number;
    pagination: NotificationPagination;
}
