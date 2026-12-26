
import Notification from "../models/Notification.js";
import FollowUpReminder from "../models/FollowUpReminder.js";

// GET ALL NOTIFICATIONS
export const getAllNotifications = async (req, res) => {
    try {
        const page = req.validated.query.page;
        const limit = req.validated.query.limit;

        const skip = (page - 1) * limit;

        const [notifications, totalNotifications, unreadCount] =
            await Promise.all([
                Notification.find()
                    .populate("reminderId", "customerName customerPhone reminderDate note status")
                    .sort({ createdAt: -1 })
                    .skip(skip)
                    .limit(limit)
                    .lean(),

                Notification.countDocuments(),

                Notification.countDocuments({ read: false }),
            ]);

        return res.status(200).json({
            success: true,
            message: "Notifications retrieved successfully.",
            data: {
                notifications,
                unreadCount,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalNotifications / limit),
                    totalNotifications,
                    limit,
                },
            },
        });
    } catch (error) {
        console.error("Get notifications error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve notifications.",
        });
    }
};


// GET UNREAD NOTIFICATION COUNT
export const getUnreadNotificationCount = async (req, res) => {
    try {
        const unreadCount = await Notification.countDocuments({
            read: false,
        });

        return res.status(200).json({
            success: true,
            data: { unreadCount },
        });
    } catch (error) {
        console.error("Unread notification count error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve unread notification count.",
        });
    }
};


// MARK SINGLE NOTIFICATION AS READ
export const markNotificationAsRead = async (req, res) => {
    try {
        const notification = await Notification.findByIdAndUpdate(
            req.validated.params.id,
            {
                $set: {
                    read: true,
                    readAt: new Date(),
                },
            },
            {
                new: true,
            }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read.",
            data: notification,
        });
    } catch (error) {
        console.error("Mark notification as read error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update notification.",
        });
    }
};


// MARK ALL NOTIFICATIONS AS READ
export const markAllNotificationsAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            { read: false },
            {
                $set: {
                    read: true,
                    readAt: new Date(),
                },
            }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read.",
        });
    } catch (error) {
        console.error("Mark all notifications as read error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to update notifications.",
        });
    }
};


export const generateUpcomingFollowUpNotifications = async (req, res) => {
    try {
        const now = new Date();

        // Generate notifications only from 9 AM IST onwards.
        const kolkataTime = new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle: "h23",
            timeZone: "Asia/Kolkata",
        }).format(now);

        const [hour] = kolkataTime.split(":").map(Number);

        if (hour < 9) {
            return res.status(200).json({
                success: true,
                message: "Upcoming notifications are not due yet.",
            });
        }

        // Get tomorrow's calendar date in Kolkata.
        const dateParts = new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
            year: "numeric",
            month: "2-digit",
            day: "2-digit",
        }).formatToParts(now);

        const parts = Object.fromEntries(
            dateParts.map(({ type, value }) => [type, value])
        );

        const tomorrow = new Date(
            Date.UTC(
                Number(parts.year),
                Number(parts.month) - 1,
                Number(parts.day) + 1
            )
        );

        const tomorrowString = tomorrow.toISOString().slice(0, 10);

        // Convert Kolkata midnight into its UTC equivalent.
        const targetDate = new Date(
            Date.UTC(
                tomorrow.getUTCFullYear(),
                tomorrow.getUTCMonth(),
                tomorrow.getUTCDate()
            ) - (5 * 60 + 30) * 60 * 1000
        );

        const nextDate = new Date(
            targetDate.getTime() + 24 * 60 * 60 * 1000
        );

        // Find pending reminders scheduled for tomorrow.
        const reminders = await FollowUpReminder.find({
            status: "pending",
            reminderDate: {
                $gte: targetDate,
                $lt: nextDate,
            },
        }).populate("customerId", "name phone");

        let created = 0;

        for (const reminder of reminders) {
            const customerName =
                reminder.customerName ||
                reminder.customerId?.name ||
                "Unknown contact";

            const customerPhone =
                reminder.customerPhone ||
                reminder.customerId?.phone ||
                "";

            const result = await Notification.updateOne(
                {
                    reminderId: reminder._id,
                    type: "FOLLOW_UP_REMINDER",
                },
                {
                    $setOnInsert: {
                        type: "FOLLOW_UP_REMINDER",
                        title: "Upcoming Follow-up Tomorrow",
                        message: `You have a follow-up scheduled tomorrow for ${customerName} (${customerPhone}).`,
                        reminderId: reminder._id,
                        read: false,
                        readAt: null,
                    },
                },
                {
                    upsert: true,
                }
            );

            if (result.upsertedCount > 0) {
                created++;
            }
        }

        return res.status(200).json({
            success: true,
            message: "Upcoming follow-up notifications generated.",
            data: {
                targetDate: tomorrowString,
                remindersFound: reminders.length,
                notificationsCreated: created,
            },
        });

    } catch (error) {
        console.error(
            "Generate upcoming notifications error:",
            error
        );

        return res.status(500).json({
            success: false,
            message: "Unable to generate upcoming notifications.",
        });
    }
};
