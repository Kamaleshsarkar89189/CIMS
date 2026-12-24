
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    Pencil,
    User,
    Phone,
    MapPin,
    Calendar,
    Users,
    FileText,
    RefreshCw,
    AlertCircle,
} from "lucide-react";

import {
    getCustomerById,
    deleteCustomer,
    type Customer,
} from "@/services/customerService";

export default function CustomerDetailsPage() {
    const params = useParams();
    const router = useRouter();

    const id = params.id as string;

    const [customer, setCustomer] = useState<Customer | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const handleDelete = async () => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this customer? This action cannot be undone."
        );

        if (!confirmed) return;

        try {
            await deleteCustomer(id);
            router.push("/customers");
            router.refresh();
        } catch (error: any) {
            alert(
                error.response?.data?.message || "Failed to delete customer."
            );
        }
    };
    
    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getCustomerById(id);
                setCustomer(data);
            } catch (err) {
                console.error("Customer details error:", err);
                setError("Unable to load customer details.");
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchCustomer();
        }
    }, [id]);

    const formatDate = (date?: string) => {
        if (!date) return "—";

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short",
        });
    };

    if (loading) {
        return (
            <div className="flex min-h-[300px] flex-col items-center justify-center">
                <RefreshCw size={28} className="animate-spin text-primary" />
                <p className="mt-3 text-sm text-muted-foreground">
                    Loading customer details...
                </p>
            </div>
        );
    }

    if (error || !customer) {
        return (
            <div className="rounded-xl border border-destructive/30 p-8 text-center">
                <AlertCircle
                    size={30}
                    className="mx-auto text-destructive"
                />
                <p className="mt-3 text-sm text-destructive">
                    {error || "Customer not found."}
                </p>

                <button
                    onClick={() => router.push("/customers")}
                    className="mt-4 rounded-md border px-4 py-2 text-sm hover:bg-muted"
                >
                    Back to Customers
                </button>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <Link
                        href="/customers"
                        className="rounded-lg border p-2 hover:bg-muted"
                    >
                        <ArrowLeft size={20} />
                    </Link>

                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">
                            Customer Details
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            View complete customer information.
                        </p>
                    </div>
                </div>

                <Link
                    href={`/customers/${customer._id}/edit`}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
                >
                    <Pencil size={16} />
                    Edit Customer
                </Link>
            </div>

            {/* Customer Profile */}
            <div className="rounded-xl border bg-card p-6">
                <div className="flex flex-wrap items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <User size={32} />
                    </div>

                    <div>
                        <h2 className="text-xl font-bold">
                            {customer.name}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Customer ID: {customer._id}
                        </p>
                    </div>
                </div>
            </div>

            {/* Personal Information */}
            <div className="rounded-xl border bg-card p-6">
                <div className="mb-5 flex items-center gap-2">
                    <User size={20} className="text-primary" />
                    <h2 className="font-semibold">Personal Information</h2>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <Info label="Full Name" value={customer.name} />
                    <Info label="Age" value={customer.age} />
                    <Info label="Gender" value={customer.gender} />
                </div>
            </div>

            {/* Contact Information */}
            <div className="rounded-xl border bg-card p-6">
                <div className="mb-5 flex items-center gap-2">
                    <Phone size={20} className="text-primary" />
                    <h2 className="font-semibold">Contact Information</h2>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <Info label="Phone Number" value={customer.phone} />
                    <Info label="Place" value={customer.place} />
                    <Info label="Ward Number" value={customer.wardNumber} />
                    <Info label="Full Address" value={customer.address} />
                </div>
            </div>

            {/* Notes */}
            <div className="rounded-xl border bg-card p-6">
                <div className="mb-5 flex items-center gap-2">
                    <FileText size={20} className="text-primary" />
                    <h2 className="font-semibold">Additional Notes</h2>
                </div>

                <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {customer.notes || "No additional notes available."}
                </p>
            </div>

            {/* Record Information */}
            <div className="rounded-xl border bg-card p-6">
                <div className="mb-5 flex items-center gap-2">
                    <Calendar size={20} className="text-primary" />
                    <h2 className="font-semibold">Record Information</h2>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <Info
                        label="Created At"
                        value={formatDate(customer.createdAt)}
                    />
                    <Info
                        label="Last Updated"
                        value={formatDate(customer.updatedAt)}
                    />
                </div>
            </div>
            <button
                type="button"
                onClick={handleDelete}
                className="rounded-md bg-red-600 px-4 py-2 text-sm text-white hover:bg-red-700"
            >
                Delete Customer
            </button>
        </div>
    );
}

function Info({
    label,
    value,
}: {
    label: string;
    value?: string | number;
}) {
    return (
        <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">
                {label}
            </p>
            <p className="break-words text-sm font-medium">
                {value !== undefined && value !== null && value !== ""
                    ? value
                    : "—"}
            </p>
        </div>
    );
}
