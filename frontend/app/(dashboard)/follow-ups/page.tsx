"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
    Plus,
    RefreshCw,
    CalendarDays,
    CheckCircle,
    XCircle,
    Eye,
    Pencil,
} from "lucide-react";

import {
    getFollowUpReminders,
    completeFollowUpReminder,
    cancelFollowUpReminder,
} from "@/services/followUpReminderService";

import type {
    FollowUpReminder,
    FollowUpStatus,
    FollowUpPagination,
} from "@/types/followUpReminder";

export default function FollowUpsPage() {
    const router = useRouter();

    const [reminders, setReminders] = useState<FollowUpReminder[]>([]);
    const [pagination, setPagination] = useState<FollowUpPagination | null>(null);

    const [page, setPage] = useState(1);
    const [status, setStatus] = useState<FollowUpStatus | "all">("all");

    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [error, setError] = useState("");

    const fetchReminders = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getFollowUpReminders({
                page,
                limit: 10,
                ...(status !== "all" && { status }),
            });

            setReminders(response.reminders);
            setPagination(response.pagination);
        } catch (err: any) {
            console.error("Failed to fetch reminders:", err);

            setError(
                err.response?.data?.message ||
                "Unable to load follow-up reminders."
            );
        } finally {
            setLoading(false);
        }
    }, [page, status]);

    useEffect(() => {
        fetchReminders();
    }, [fetchReminders]);

    const handleComplete = async (id: string) => {
        if (!window.confirm("Mark this reminder as completed?")) return;

        try {
            setActionLoading(id);
            await completeFollowUpReminder(id);
            await fetchReminders();
        } catch (err: any) {
            alert(
                err.response?.data?.message ||
                "Unable to complete reminder."
            );
        } finally {
            setActionLoading(null);
        }
    };

    const handleCancel = async (id: string) => {
        if (!window.confirm("Cancel this follow-up reminder?")) return;

        try {
            setActionLoading(id);
            await cancelFollowUpReminder(id);
            await fetchReminders();
        } catch (err: any) {
            alert(
                err.response?.data?.message ||
                "Unable to cancel reminder."
            );
        } finally {
            setActionLoading(null);
        }
    };

    const getStatusClass = (value: FollowUpStatus) => {
        switch (value) {
            case "pending":
                return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
            case "completed":
                return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
            case "cancelled":
                return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
        }
    };

    const formatDate = (date: string) => {
        return new Intl.DateTimeFormat("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: "Asia/Kolkata",
        }).format(new Date(date));
    };

    return (
        <div className="space-y-6 p-6">
            {/* Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Follow-up Reminders
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage your scheduled customer follow-ups.
                    </p>
                </div>

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={fetchReminders}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <Link
                        href="/follow-ups/add"
                        className="flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                    >
                        <Plus size={16} />
                        Add Reminder
                    </Link>
                </div>
            </div>

            {/* Status Filter */}
            <div className="flex flex-wrap gap-2">
                {(["all", "pending", "completed", "cancelled"] as const).map(
                    (value) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => {
                                setStatus(value);
                                setPage(1);
                            }}
                            className={`rounded-md px-4 py-2 text-sm font-medium capitalize ${status === value
                                ? "bg-primary text-primary-foreground"
                                : "border hover:bg-muted"
                                }`}
                        >
                            {value}
                        </button>
                    )
                )}
            </div>

            {/* Error */}
            {error && (
                <div className="rounded-md border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
                    {error}
                </div>
            )}

            {/* Table */}
            <div className="overflow-hidden rounded-xl border bg-card">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b bg-muted/50">
                            <tr>
                                <th className="px-4 py-3 font-semibold">Contact Name</th>
                                <th className="px-4 py-3 font-semibold">Phone</th>
                                <th className="px-4 py-3 font-semibold">Contact Type</th>
                                <th className="px-4 py-3 font-semibold">Reminder Date</th>
                                <th className="px-4 py-3 font-semibold">Note</th>
                                <th className="px-4 py-3 font-semibold">Status</th>
                                <th className="px-4 py-3 font-semibold">Email</th>
                                <th className="px-4 py-3 text-right font-semibold">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y">
                            {loading ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                                        Loading reminders...
                                    </td>
                                </tr>
                            ) : reminders.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">
                                        <CalendarDays className="mx-auto mb-2" size={28} />
                                        No follow-up reminders found.
                                    </td>
                                </tr>
                            ) : (
                                reminders.map((reminder) => (
                                    <tr key={reminder._id} className="hover:bg-muted/30">
                                        <td className="px-4 py-3 font-medium">
                                            {reminder.customerName || reminder.customerId?.name || "Unknown"}
                                        </td>

                                        <td className="px-4 py-3">
                                            {reminder.customerPhone || reminder.customerId?.phone || "—"}
                                        </td>

                                        <td className="px-4 py-3">
                                            {reminder.customerId ? (
                                                <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-800 dark:bg-blue-900/30 dark:text-blue-400">
                                                    Existing Customer
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-800 dark:bg-purple-900/30 dark:text-purple-400">
                                                    New Person
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap">
                                            {formatDate(reminder.reminderDate)}
                                        </td>

                                        <td className="max-w-xs truncate px-4 py-3">
                                            {reminder.note || "—"}
                                        </td>

                                        <td className="px-4 py-3">
                                            <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusClass(reminder.status)}`}>
                                                {reminder.status}
                                            </span>
                                        </td>

                                        <td className="px-4 py-3">
                                            {reminder.notificationSent ? (
                                                <span className="text-green-600 dark:text-green-400">
                                                    Sent
                                                </span>
                                            ) : (
                                                <span className="text-muted-foreground">
                                                    Pending
                                                </span>
                                            )}
                                        </td>

                                        <td className="px-4 py-3">
                                            <div className="flex justify-end gap-2">
                                                {reminder.status === "pending" && (
                                                    <button
                                                        type="button"
                                                        title="Edit reminder"
                                                        onClick={() =>
                                                            router.push(`/follow-ups/${reminder._id}/edit`)
                                                        }
                                                        className="rounded-md border p-2 hover:bg-muted"
                                                    >
                                                        <Pencil size={16} />
                                                    </button>
                                                )}
                                                {reminder.customerId && (
                                                    <button
                                                        type="button"
                                                        title="View customer"
                                                        onClick={() =>
                                                            router.push(`/customers/${reminder.customerId!._id}`)
                                                        }
                                                        className="rounded-md border p-2 hover:bg-muted"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                )}

                                                {reminder.status === "pending" && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            title="Complete reminder"
                                                            disabled={actionLoading === reminder._id}
                                                            onClick={() => handleComplete(reminder._id)}
                                                            className="rounded-md border p-2 text-green-600 hover:bg-green-50 disabled:opacity-50 dark:hover:bg-green-900/20"
                                                        >
                                                            <CheckCircle size={16} />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            title="Cancel reminder"
                                                            disabled={actionLoading === reminder._id}
                                                            onClick={() => handleCancel(reminder._id)}
                                                            className="rounded-md border p-2 text-destructive hover:bg-destructive/10 disabled:opacity-50"
                                                        >
                                                            <XCircle size={16} />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination */}
            {pagination && (
                <div className="flex items-center justify-between gap-4">
                    <p className="text-sm text-muted-foreground">
                        Page {pagination.currentPage} of {pagination.totalPages}
                        {" "}({pagination.totalReminders} reminders)
                    </p>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={page <= 1 || loading}
                            onClick={() => setPage((current) => current - 1)}
                            className="rounded-md border px-4 py-2 text-sm disabled:opacity-50"
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={page >= pagination.totalPages || loading}
                            onClick={() => setPage((current) => current + 1)}
                            className="rounded-md border px-4 py-2 text-sm disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}