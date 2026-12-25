"use client";

import { useState } from "react";

import { getCustomers } from "@/services/customerService";
import { createFollowUpReminder } from "@/services/followUpReminderService";

import type { Customer } from "@/types/customer";

interface FollowUpReminderFormProps {
    onSuccess?: () => void;
    onCancel?: () => void;
    customerId?: string;
}

export default function FollowUpReminderForm({
    onSuccess,
    onCancel,
    customerId,
}: FollowUpReminderFormProps) {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [selectedCustomer, setSelectedCustomer] = useState(customerId || "");
    const [reminderDate, setReminderDate] = useState("");
    const [note, setNote] = useState("");

    const [loading, setLoading] = useState(false);
    const [fetchingCustomers, setFetchingCustomers] = useState(true);
    const [error, setError] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);

    const searchCustomers = async (search: string) => {
        try {
            setFetchingCustomers(true);

            const response = await getCustomers({
                page: 1,
                limit: 50,
                search,
            });

            setCustomers(response.customers);
        } catch (error) {
            console.error("Failed to search customers:", error);
            setError("Unable to search customers.");
        } finally {
            setFetchingCustomers(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!selectedCustomer || !reminderDate) {
            setError("Please select a customer and reminder date.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            await createFollowUpReminder({
                customerId: selectedCustomer,
                reminderDate,
                note: note.trim(),
            });

            alert("Follow-up reminder created successfully.");

            setReminderDate("");
            setNote("");

            onSuccess?.();
        } catch (err: any) {
            console.error("Reminder creation failed:", err);

            setError(
                err.response?.data?.message ||
                "Unable to create follow-up reminder."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-xl border bg-card p-6"
        >
            <div>
                <h2 className="text-xl font-semibold">
                    Create Follow-up Reminder
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                    Schedule a date to contact your customer.
                </p>
            </div>

            {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                    {error}
                </div>
            )}

            <div className="relative space-y-2">
                <label className="text-sm font-medium">
                    Search Customer
                </label>

                <input
                    type="text"
                    value={searchTerm}
                    placeholder="Search by customer name or phone..."
                    disabled={!!customerId}
                    onChange={(e) => {
                        const value = e.target.value;
                        setSearchTerm(value);
                        setSelectedCustomer("");
                        setShowCustomerDropdown(true);
                        searchCustomers(value);
                    }}
                    onFocus={() => setShowCustomerDropdown(true)}
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />

                {showCustomerDropdown && !customerId && (
                    <div className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-md border bg-background shadow-lg">
                        {fetchingCustomers ? (
                            <p className="p-3 text-sm text-muted-foreground">
                                Searching customers...
                            </p>
                        ) : customers.length > 0 ? (
                            customers.map((customer) => (
                                <button
                                    key={customer._id}
                                    type="button"
                                    onClick={() => {
                                        setSelectedCustomer(customer._id);
                                        setSearchTerm(
                                            `${customer.name} - ${customer.phone}`
                                        );
                                        setShowCustomerDropdown(false);
                                    }}
                                    className="block w-full border-b px-3 py-2 text-left text-sm hover:bg-muted"
                                >
                                    <span className="font-medium">
                                        {customer.name}
                                    </span>
                                    <span className="block text-xs text-muted-foreground">
                                        {customer.phone}
                                    </span>
                                </button>
                            ))
                        ) : (
                            <p className="p-3 text-sm text-muted-foreground">
                                No customers found.
                            </p>
                        )}
                    </div>
                )}
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">
                    Follow-up Date *
                </label>

                <input
                    type="date"
                    value={reminderDate}
                    onChange={(e) => setReminderDate(e.target.value)}
                    min={new Date().toLocaleDateString("en-CA", {
                        timeZone: "Asia/Kolkata",
                    })}
                    required
                    className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                />
            </div>

            <div className="space-y-2">
                <label className="text-sm font-medium">
                    Reminder Note
                </label>

                <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Example: Customer requested a call regarding loan approval."
                    rows={4}
                    maxLength={500}
                    className="w-full resize-y rounded-md border bg-background px-3 py-2 text-sm"
                />

                <p className="text-right text-xs text-muted-foreground">
                    {note.length}/500 characters
                </p>
            </div>

            <div className="flex justify-end gap-3">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={loading}
                        className="rounded-md border px-5 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
                    >
                        Cancel
                    </button>
                )}

                <button
                    type="submit"
                    disabled={loading || fetchingCustomers || customers.length === 0}
                    className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                    {loading ? "Creating..." : "Create Reminder"}
                </button>
            </div>
        </form>
    );
}