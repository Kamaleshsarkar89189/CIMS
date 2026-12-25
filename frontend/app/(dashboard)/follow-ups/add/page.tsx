"use client";

import { useRouter } from "next/navigation";

import FollowUpReminderForm from "@/components/follow-ups/FollowUpReminderForm";

export default function AddFollowUpPage() {
    const router = useRouter();

    const handleSuccess = () => {
        router.push("/follow-ups");
        router.refresh();
    };

    const handleCancel = () => {
        router.back();
    };

    return (
        <div className="mx-auto max-w-3xl space-y-6 p-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">
                    Add Follow-up Reminder
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    Schedule a follow-up with an existing customer.
                </p>
            </div>

            <FollowUpReminderForm
                onSuccess={handleSuccess}
                onCancel={handleCancel}
            />
        </div>
    );
}