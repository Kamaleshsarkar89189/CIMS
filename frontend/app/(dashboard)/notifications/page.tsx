
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    Bell,
    CheckCheck,
    RefreshCw,
    CalendarDays,
    Phone,
    AlertCircle,
} from "lucide-react";

import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from "@/services/notificationService";

import type { AppNotification } from "@/types/notification";

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updating, setUpdating] = useState(false);

    const fetchNotifications = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const result = await getNotifications(1, 100);

            setNotifications(result.notifications);
            setUnreadCount(result.unreadCount);
        } catch (err) {
            console.error("Failed to fetch notifications:", err);
            setError("Unable to load notifications. Please try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchNotifications();
    }, [fetchNotifications]);

    const handleMarkAsRead = async (id: string) => {
        try {
            await markNotificationAsRead(id);

            setNotifications((previous) =>
                previous.map((notification) =>
                    notification._id === id
                        ? { ...notification, read: true, readAt: new Date().toISOString() }
                        : notification
                )
            );

            setUnreadCount((previous) => Math.max(0, previous - 1));
        } catch (err) {
            console.error("Failed to mark notification as read:", err);
            setError("Unable to update notification.");
        }
    };

    const handleMarkAllAsRead = async () => {
        try {
            setUpdating(true);
            await markAllNotificationsAsRead();

            setNotifications((previous) =>
                previous.map((notification) => ({
                    ...notification,
                    read: true,
                    readAt: new Date().toISOString(),
                }))
            );

            setUnreadCount(0);
        } catch (err) {
            console.error("Failed to mark all notifications as read:", err);
            setError("Unable to update notifications.");
        } finally {
            setUpdating(false);
        }
    };

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Kolkata",
        });

    const getReminder = (notification: AppNotification) =>
        typeof notification.reminderId === "string"
            ? null
            : notification.reminderId;

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Notifications
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        View your upcoming follow-up reminders.
                    </p>
                </div>

                <div className="flex flex-wrap gap-2">
                    <button
                        onClick={fetchNotifications}
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        onClick={handleMarkAllAsRead}
                        disabled={updating || unreadCount === 0}
                        className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90 disabled:opacity-50"
                    >
                        <CheckCheck size={16} />
                        Mark all as read
                    </button>
                </div>
            </div>

            <div className="rounded-xl border bg-card p-5">
                <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-3 text-primary">
                        <Bell size={22} />
                    </div>

                    <div>
                        <p className="text-sm text-muted-foreground">
                            Unread notifications
                        </p>
                        <p className="text-2xl font-bold">{unreadCount}</p>
                    </div>
                </div>
            </div>

            {error && (
                <div className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600">
                    <AlertCircle size={18} />
                    {error}
                </div>
            )}

            {loading ? (
                <div className="py-12 text-center text-muted-foreground">
                    Loading notifications...
                </div>
            ) : notifications.length === 0 ? (
                <div className="rounded-xl border py-12 text-center">
                    <Bell className="mx-auto mb-3 text-muted-foreground" size={32} />
                    <h2 className="font-semibold">No notifications yet</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Upcoming follow-up notifications will appear here.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {notifications.map((notification) => {
                        const reminder = getReminder(notification);

                        return (
                            <div
                                key={notification._id}
                                className={`rounded-xl border p-4 transition-colors ${notification.read
                                        ? "bg-card"
                                        : "border-primary/30 bg-primary/5"
                                    }`}
                            >
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                    <div className="flex gap-3">
                                        <div className="mt-1 rounded-full bg-primary/10 p-2 text-primary">
                                            <Bell size={18} />
                                        </div>

                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold">
                                                    {notification.title}
                                                </h3>

                                                {!notification.read && (
                                                    <span className="rounded-full bg-primary px-2 py-0.5 text-xs text-primary-foreground">
                                                        New
                                                    </span>
                                                )}
                                            </div>

                                            <p className="mt-1 text-sm text-muted-foreground">
                                                {notification.message}
                                            </p>

                                            {reminder && (
                                                <div className="mt-3 space-y-2 text-sm">
                                                    <p className="flex items-center gap-2">
                                                        <Phone size={15} />
                                                        {reminder.customerName} · {reminder.customerPhone}
                                                    </p>

                                                    <p className="flex items-center gap-2">
                                                        <CalendarDays size={15} />
                                                        Follow-up date: {formatDate(reminder.reminderDate)}
                                                    </p>

                                                    {reminder.note && (
                                                        <p className="text-muted-foreground">
                                                            Note: {reminder.note}
                                                        </p>
                                                    )}

                                                    <Link
                                                        href="/follow-ups"
                                                        className="inline-block font-medium text-primary hover:underline"
                                                    >
                                                        View follow-ups →
                                                    </Link>
                                                </div>
                                            )}

                                            <p className="mt-3 text-xs text-muted-foreground">
                                                Received: {formatDate(notification.createdAt)}
                                            </p>
                                        </div>
                                    </div>

                                    {!notification.read && (
                                        <button
                                            onClick={() => handleMarkAsRead(notification._id)}
                                            className="shrink-0 rounded-lg border px-3 py-2 text-sm hover:bg-muted"
                                        >
                                            Mark as read
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
