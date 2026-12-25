"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import EditFollowUpReminderForm from "@/components/follow-ups/EditFollowUpReminderForm";
import { getFollowUpReminders } from "@/services/followUpReminderService";

import type { FollowUpReminder } from "@/types/followUpReminder";

export default function EditFollowUpPage() {
    const params = useParams();
    const router = useRouter();

    const id = params.id as string;

    const [reminder, setReminder] = useState<FollowUpReminder | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchReminder = async () => {
            try {
                setLoading(true);
                setError("");

                // Find the reminder from the paginated API.
                // We'll improve this with a dedicated GET-by-ID API later.
                const response = await getFollowUpReminders({
                    page: 1,
                    limit: 100,
                });

                const foundReminder = response.reminders.find(
                    (item) => item._id === id
                );

                if (!foundReminder) {
                    setError("Reminder not found.");
                    return;
                }

                setReminder(foundReminder);
            } catch (err: any) {
                console.error("Failed to fetch reminder:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load reminder."
                );
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchReminder();
        }
    }, [id]);

    if (loading) {
        return (
            <div className="p-6 text-center text-muted-foreground">
                Loading reminder...
            </div>
        );
    }

    if (error || !reminder) {
        return (
            <div className="space-y-4 p-6">
                <div className="rounded-md bg-destructive/10 p-4 text-sm text-destructive">
                    {error || "Reminder not found."}
                </div>

                <button
                    type="button"
                    onClick={() => router.push("/follow-ups")}
                    className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
                >
                    Back to Follow-ups
                </button>
            </div>
        );
    }

    if (reminder.status !== "pending") {
        return (
            <div className="space-y-4 p-6">
                <p className="rounded-md border p-4 text-sm">
                    Only pending reminders can be edited.
                </p>

                <button
                    type="button"
                    onClick={() => router.push("/follow-ups")}
                    className="rounded-md border px-4 py-2 text-sm hover:bg-muted"
                >
                    Back to Follow-ups
                </button>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-2xl space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-bold">
                    Edit Follow-up Reminder
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    Update the scheduled date or reminder note.
                </p>
            </div>

            <div className="rounded-xl border bg-card p-6">
                <EditFollowUpReminderForm
                    reminder={reminder}
                    onSuccess={() => {
                        router.push("/follow-ups");
                        router.refresh();
                    }}
                    onCancel={() => router.back()}
                />
            </div>
        </div>
    );
}