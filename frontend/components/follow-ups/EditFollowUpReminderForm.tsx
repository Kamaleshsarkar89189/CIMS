
"use client";

import { useState } from "react";

import { updateFollowUpReminder } from "@/services/followUpReminderService";

import type { FollowUpReminder } from "@/types/followUpReminder";

interface EditFollowUpReminderFormProps {
    reminder: FollowUpReminder;
    onSuccess?: () => void;
    onCancel?: () => void;
}

export default function EditFollowUpReminderForm({
    reminder,
    onSuccess,
    onCancel,
}: EditFollowUpReminderFormProps) {
    const [reminderDate, setReminderDate] = useState(
        reminder.reminderDate.slice(0, 10)
    );

    const [note, setNote] = useState(reminder.note || "");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const customerName =
        reminder.customerName ||
        reminder.customerId?.name ||
        "Unknown contact";

    const customerPhone =
        reminder.customerPhone ||
        reminder.customerId?.phone ||
        "Not available";

    const contactType = reminder.customerId
        ? "Existing Customer"
        : "New Person";

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!reminderDate) {
            setError("Please select a reminder date.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await updateFollowUpReminder(reminder._id, {
                reminderDate,
                note: note.trim(),
            });

            alert("Reminder updated successfully.");

            onSuccess?.();
        } catch (err: any) {
            console.error("Reminder update failed:", err);

            setError(
                err.response?.data?.message ||
                "Unable to update reminder."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {/* Contact Information */}
            <div className="space-y-3 rounded-lg border p-4">
                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Contact Name
                    </label>

                    <input
                        value={customerName}
                        disabled
                        className="w-full rounded-md border bg-muted px-3 py-2 text-sm"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Phone Number
                    </label>

                    <input
                        value={customerPhone}
                        disabled
                        className="w-full rounded-md border bg-muted px-3 py-2 text-sm"
                    />
                </div>

                <div>
                    <label className="mb-2 block text-sm font-medium">
                        Contact Type
                    </label>

                    <input
                        value={contactType}
                        disabled
                        className="w-full rounded-md border bg-muted px-3 py-2 text-sm"
                    />
                </div>
            </div>

            {/* Reminder Date */}
            <div>
                <label className="mb-2 block text-sm font-medium">
                    Follow-up Date *
                </label>

                <input
                    type="date"
                    value={reminderDate}
                    onChange={(e) => setReminderDate(e.target.value)}
                    required
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
            </div>

            {/* Reminder Note */}
            <div>
                <label className="mb-2 block text-sm font-medium">
                    Reminder Note
                </label>

                <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    maxLength={500}
                    rows={4}
                    placeholder="Enter reminder details..."
                    className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm"
                />

                <p className="mt-1 text-right text-xs text-muted-foreground">
                    {note.length}/500 characters
                </p>
            </div>

            {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                    {error}
                </div>
            )}

            <div className="flex justify-end gap-3">
                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="rounded-md border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50"
                >
                    {loading ? "Updating..." : "Update Reminder"}
                </button>
            </div>
        </form>
    );
}
