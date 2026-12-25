import api from "@/lib/axios";

import type {
    FollowUpReminder,
    FollowUpPagination,
    CreateFollowUpReminderData,
    UpdateFollowUpReminderData,
    FollowUpStatus,
} from "@/types/followUpReminder";

// GET ALL FOLLOW-UP REMINDERS
export const getFollowUpReminders = async (params?: {
    page?: number;
    limit?: number;
    status?: FollowUpStatus;
}): Promise<{
    reminders: FollowUpReminder[];
    pagination: FollowUpPagination;
}> => {
    const response = await api.get("/follow-up-reminders", {
        params,
    });

    return response.data.data;
};

// CREATE FOLLOW-UP REMINDER
export const createFollowUpReminder = async (
    data: CreateFollowUpReminderData
): Promise<FollowUpReminder> => {
    const response = await api.post("/follow-up-reminders", data);

    return response.data.data;
};

// UPDATE FOLLOW-UP REMINDER
export const updateFollowUpReminder = async (
    id: string,
    data: UpdateFollowUpReminderData
): Promise<FollowUpReminder> => {
    const response = await api.patch(
        `/follow-up-reminders/${id}`,
        data
    );

    return response.data.data;
};

// COMPLETE FOLLOW-UP REMINDER
export const completeFollowUpReminder = async (
    id: string
): Promise<FollowUpReminder> => {
    const response = await api.patch(
        `/follow-up-reminders/${id}/complete`
    );

    return response.data.data;
};

// CANCEL FOLLOW-UP REMINDER
export const cancelFollowUpReminder = async (
    id: string
): Promise<FollowUpReminder> => {
    const response = await api.patch(
        `/follow-up-reminders/${id}/cancel`
    );

    return response.data.data;
};