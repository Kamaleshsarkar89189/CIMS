import type { CustomerImage } from "./customer";

export type FollowUpStatus =
    | "pending"
    | "completed"
    | "cancelled";

export interface FollowUpCustomer {
    _id: string;
    name: string;
    phone: string;
    profileImage?: CustomerImage;
}

export interface FollowUpCreator {
    _id: string;
    name: string;
    email: string;
}


export interface FollowUpReminder {
    _id: string;

    // Existing customer ID, or null for a new person.
    customerId: FollowUpCustomer | null;

    // Contact details stored directly in the reminder.
    customerName: string;
    customerPhone: string;

    customerProfileImage?: CustomerImage | null;

    reminderDate: string;
    note: string;
    status: FollowUpStatus;
    notificationSent: boolean;
    notificationSentAt: string | null;
    notificationProcessingAt: string | null;
    createdBy: FollowUpCreator | string;
    completedAt: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface CreateFollowUpReminderData {
    customerId?: string;
    customerName: string;
    customerPhone: string;
    reminderDate: string;
    note?: string;
}


export interface UpdateFollowUpReminderData {
    reminderDate?: string;
    note?: string;
}

export interface FollowUpPagination {
    currentPage: number;
    limit: number;
    totalReminders: number;
    totalPages: number;
}