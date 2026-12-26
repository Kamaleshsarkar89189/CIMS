
"use client";

import { useEffect, useState } from "react";

import {
    getCustomers,
    getCustomerById,
} from "@/services/customerService";

import { createFollowUpReminder } from "@/services/followUpReminderService";

import type { Customer } from "@/types/customer";

interface FollowUpReminderFormProps {
    onSuccess?: () => void;
    onCancel?: () => void;
    customerId?: string;
}

type CustomerMode = "existing" | "new";

export default function FollowUpReminderForm({
    onSuccess,
    onCancel,
    customerId,
}: FollowUpReminderFormProps) {
    const [mode, setMode] = useState<CustomerMode>(
        customerId ? "existing" : "existing"
    );

    const [customers, setCustomers] = useState<Customer[]>([]);
    const [selectedCustomer, setSelectedCustomer] =
        useState<Customer | null>(null);

    const [customerName, setCustomerName] = useState("");
    const [customerPhone, setCustomerPhone] = useState("");

    const [searchTerm, setSearchTerm] = useState("");
    const [showCustomerDropdown, setShowCustomerDropdown] =
        useState(false);

    const [reminderDate, setReminderDate] = useState("");
    const [note, setNote] = useState("");

    const [loading, setLoading] = useState(false);
    const [fetchingCustomers, setFetchingCustomers] = useState(false);
    const [error, setError] = useState("");

    // Load a preselected customer when opened from customer details.
    useEffect(() => {
        if (!customerId) return;

        const fetchSelectedCustomer = async () => {
            try {
                setFetchingCustomers(true);

                const customer = await getCustomerById(customerId);

                setSelectedCustomer(customer);
                setSearchTerm(`${customer.name} - ${customer.phone}`);
            } catch (err) {
                console.error("Failed to load customer:", err);
                setError("Unable to load selected customer.");
            } finally {
                setFetchingCustomers(false);
            }
        };

        fetchSelectedCustomer();
    }, [customerId]);

    // Search existing customers.
    useEffect(() => {
        if (mode !== "existing" || customerId) return;

        const timer = setTimeout(async () => {
            try {
                setFetchingCustomers(true);
                setError("");

                const response = await getCustomers({
                    page: 1,
                    limit: 50,
                    search: searchTerm.trim(),
                });

                setCustomers(response.customers);
            } catch (err) {
                console.error("Failed to search customers:", err);
                setError("Unable to search customers.");
            } finally {
                setFetchingCustomers(false);
            }
        }, 300);

        return () => clearTimeout(timer);
    }, [searchTerm, mode, customerId]);

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setError("");

        if (!reminderDate) {
            setError("Please select a reminder date.");
            return;
        }

        let finalName = "";
        let finalPhone = "";
        let finalCustomerId: string | undefined;

        if (mode === "existing") {
            if (!selectedCustomer) {
                setError("Please search and select a customer.");
                return;
            }

            finalName = selectedCustomer.name;
            finalPhone = selectedCustomer.phone;
            finalCustomerId = selectedCustomer._id;
        } else {
            finalName = customerName.trim();
            finalPhone = customerPhone.trim();

            if (finalName.length < 2) {
                setError("Please enter a valid name.");
                return;
            }

            if (!/^\d{10,15}$/.test(finalPhone)) {
                setError("Please enter a valid phone number (10-15 digits).");
                return;
            }
        }

        try {
            setLoading(true);

            await createFollowUpReminder({
                ...(finalCustomerId && {
                    customerId: finalCustomerId,
                }),
                customerName: finalName,
                customerPhone: finalPhone,
                reminderDate,
                note: note.trim(),
            });

            alert("Follow-up reminder created successfully.");

            setReminderDate("");
            setNote("");
            setCustomerName("");
            setCustomerPhone("");
            setSearchTerm("");
            setSelectedCustomer(null);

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
                    Schedule a date to contact a customer or new person.
                </p>
            </div>

            {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                    {error}
                </div>
            )}

            {/* Customer selection mode */}
            {!customerId && (
                <div className="space-y-2">
                    <label className="text-sm font-medium">
                        Contact Type
                    </label>

                    <div className="grid grid-cols-2 gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setMode("existing");
                                setSelectedCustomer(null);
                                setSearchTerm("");
                                setCustomerName("");
                                setCustomerPhone("");
                                setError("");
                            }}
                            className={`rounded-md border px-4 py-2 text-sm font-medium ${mode === "existing"
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "hover:bg-muted"
                                }`}
                        >
                            Existing Customer
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setMode("new");
                                setSelectedCustomer(null);
                                setSearchTerm("");
                                setCustomerName("");
                                setCustomerPhone("");
                                setError("");
                            }}
                            className={`rounded-md border px-4 py-2 text-sm font-medium ${mode === "new"
                                    ? "border-primary bg-primary text-primary-foreground"
                                    : "hover:bg-muted"
                                }`}
                        >
                            New Person
                        </button>
                    </div>
                </div>
            )}

            {/* Existing customer search */}
            {mode === "existing" && (
                <div className="relative space-y-2">
                    <label className="text-sm font-medium">
                        Search Customer *
                    </label>

                    <input
                        type="text"
                        value={searchTerm}
                        placeholder="Search by name or phone..."
                        disabled={!!customerId}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setSelectedCustomer(null);
                            setShowCustomerDropdown(true);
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
                                            setSelectedCustomer(customer);
                                            setSearchTerm(
                                                `${customer.name} - ${customer.phone}`
                                            );
                                            setShowCustomerDropdown(false);
                                            setError("");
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

                    {selectedCustomer && (
                        <p className="text-xs text-green-600">
                            Selected: {selectedCustomer.name}
                        </p>
                    )}
                </div>
            )}

            {/* New person details */}
            {mode === "new" && (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">
                            Person Name *
                        </label>

                        <input
                            type="text"
                            value={customerName}
                            onChange={(e) =>
                                setCustomerName(e.target.value)
                            }
                            placeholder="Enter person's name"
                            maxLength={100}
                            required
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">
                            Phone Number *
                        </label>

                        <input
                            type="tel"
                            value={customerPhone}
                            onChange={(e) =>
                                setCustomerPhone(e.target.value)
                            }
                            placeholder="Enter phone number"
                            maxLength={15}
                            required
                            className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                        />
                    </div>
                </div>
            )}

            {/* Reminder date */}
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

            {/* Reminder note */}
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

            {/* Form actions */}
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
                    disabled={loading || fetchingCustomers}
                    className="rounded-md bg-primary px-5 py-2 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:opacity-50"
                >
                    {loading ? "Creating..." : "Create Reminder"}
                </button>
            </div>
        </form>
    );
}
