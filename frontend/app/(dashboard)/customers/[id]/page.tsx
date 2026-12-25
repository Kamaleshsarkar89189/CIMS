
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { getCustomerById, deleteCustomer } from "@/services/customerService";
import type { Customer } from "@/types/customer";
import FollowUpReminderForm from "@/components/follow-ups/FollowUpReminderForm";

export default function CustomerDetailsPage() {
    const params = useParams();
    const router = useRouter();

    const id = params.id as string;

    const [customer, setCustomer] = useState<Customer | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showFollowUpForm, setShowFollowUpForm] = useState(false);

    const handleDelete = async () => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${customer?.name}? This action cannot be undone.`
        );

        if (!confirmed || !customer) return;

        try {
            await deleteCustomer(customer._id);

            alert("Customer deleted successfully.");

            router.push("/customers");
            router.refresh();
        } catch (err: any) {
            console.error("Customer deletion error:", err);

            alert(
                err.response?.data?.message ||
                "Unable to delete customer. Please try again."
            );
        }
    };
    
    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                setLoading(true);
                const data = await getCustomerById(id);
                setCustomer(data);
            } catch (err) {
                console.error("Failed to fetch customer:", err);
                setError("Unable to load customer details.");
            } finally {
                setLoading(false);
            }
        };

        if (id) fetchCustomer();
    }, [id]);

    const formatDate = (date?: string) => {
        if (!date) return "N/A";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatValue = (value?: string | number) => {
        if (value === undefined || value === null || value === "") {
            return "N/A";
        }

        return value;
    };

    const Section = ({
        title,
        children,
    }: {
        title: string;
        children: React.ReactNode;
    }) => (
        <section className="rounded-xl border bg-card p-5 shadow-sm">
            <h2 className="mb-5 text-lg font-semibold">{title}</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {children}
            </div>
        </section>
    );

    const Detail = ({
        label,
        value,
    }: {
        label: string;
        value?: string | number;
    }) => (
        <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-1 break-words font-medium">
                {formatValue(value)}
            </p>
        </div>
    );

    if (loading) {
        return (
            <div className="p-6 text-center">
                Loading customer details...
            </div>
        );
    }

    if (error || !customer) {
        return (
            <div className="p-6">
                <p className="text-red-500">
                    {error || "Customer not found."}
                </p>
                <button
                    onClick={() => router.push("/customers")}
                    className="mt-4 rounded-md bg-primary px-4 py-2 text-primary-foreground"
                >
                    Back to Customers
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6 p-4 sm:p-6">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">
                        Customer Details
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Complete customer information
                    </p>
                </div>
                {showFollowUpForm && customer && (
                    <FollowUpReminderForm
                        customerId={customer._id}
                        onSuccess={() => {
                            setShowFollowUpForm(false);
                            alert("Follow-up reminder scheduled successfully.");
                        }}
                        onCancel={() => setShowFollowUpForm(false)}
                    />
                )}

                <div className="flex gap-2">
                    <button
                        onClick={() => router.push("/customers")}
                        className="rounded-md border px-4 py-2 text-sm"
                    >
                        Back
                    </button>

                    <button
                        onClick={() =>
                            router.push(`/customers/${customer._id}/edit`)
                        }
                        className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
                    >
                        Edit Customer
                    </button>
                </div>
            </div>

            {/* Customer Profile */}
            <div className="flex flex-col items-center gap-4 rounded-xl border bg-card p-6 sm:flex-row">
                {customer.profileImage?.url ? (
                    <img
                        src={customer.profileImage.url}
                        alt={customer.name}
                        className="h-28 w-28 rounded-full border object-cover"
                    />
                ) : (
                    <div className="flex h-28 w-28 items-center justify-center rounded-full bg-muted text-3xl font-bold">
                        {customer.name.charAt(0).toUpperCase()}
                    </div>
                )}

                <div className="text-center sm:text-left">
                    <h2 className="text-xl font-bold">
                        {customer.name}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {customer.phone}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Customer ID: {customer._id}
                    </p>
                </div>
            </div>

            {/* Personal Information */}
            <Section title="Personal Information">
                <Detail label="Customer Name" value={customer.name} />
                <Detail label="Father Name" value={customer.fatherName} />
                <Detail label="Phone Number" value={customer.phone} />
                <Detail label="Age" value={customer.age} />
                <Detail label="Gender" value={customer.gender} />
                <Detail label="Address" value={customer.address} />
                <Detail label="Place" value={customer.place} />
                <Detail label="Notes" value={customer.notes} />
            </Section>

            {/* Showroom and Sale */}
            <Section title="Showroom and Sale Information">
                <Detail label="Showroom Name" value={customer.showroomName} />
                <Detail
                    label="Sale Date"
                    value={formatDate(customer.saleDate)}
                />
            </Section>

            {/* Vehicle and Agreement */}
            <Section title="Vehicle and Agreement Information">
                <Detail
                    label="Agreement Number"
                    value={customer.agreementNumber}
                />
                <Detail label="Applicant ID / Lead ID" value={customer.applicantId} />
                <Detail label="Model" value={customer.model} />
                <Detail label="DI Amount" value={customer.diAmount} />
            </Section>

            {/* EMI Details */}
            <Section title="EMI Details">
                <Detail
                    label="EMI Amount"
                    value={customer.emiDetails?.amount}
                />
                <Detail
                    label="Starting Date"
                    value={formatDate(customer.emiDetails?.startingDate)}
                />
                <Detail
                    label="Ending Date"
                    value={formatDate(customer.emiDetails?.endingDate)}
                />
            </Section>

            {/* Reference Contacts */}
            <Section title="Reference Contacts">
                {customer.referenceContacts?.length ? (
                    customer.referenceContacts.map((reference, index) => (
                        <div
                            key={index}
                            className="rounded-lg border p-3"
                        >
                            <p className="mb-2 text-sm font-semibold">
                                Reference {index + 1}
                            </p>
                            <Detail
                                label="Name"
                                value={reference.name}
                            />
                            <Detail
                                label="Phone"
                                value={reference.phone}
                            />
                        </div>
                    ))
                ) : (
                    <p className="text-sm text-muted-foreground">
                        No reference contacts available.
                    </p>
                )}
            </Section>

            {/* RC Information */}
            <Section title="RC Information">
                <Detail label="RC Number" value={customer.rcNumber} />

                {customer.rcImage?.url && (
                    <div className="sm:col-span-2">
                        <p className="mb-2 text-sm text-muted-foreground">
                            RC Image
                        </p>
                        <a
                            href={customer.rcImage.url}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <img
                                src={customer.rcImage.url}
                                alt="RC Document"
                                className="max-h-72 rounded-lg border object-contain"
                            />
                        </a>
                    </div>
                )}
            </Section>

            {/* Loan Details */}
            <Section title="Loan Details">
                <Detail label="ORP" value={customer.loanDetails?.orp} />
                <Detail label="MR" value={customer.loanDetails?.mr} />
                <Detail
                    label="System Charges"
                    value={customer.loanDetails?.systemCharges}
                />
                <Detail
                    label="Loan Amount"
                    value={customer.loanDetails?.loanAmount}
                />
                <Detail label="LTV" value={customer.loanDetails?.ltv} />
                <Detail
                    label="Flat Rate of Interest"
                    value={customer.loanDetails?.flatRateOfInterest}
                />
                <Detail
                    label="Customer IRR"
                    value={customer.loanDetails?.customerIRR}
                />
                <Detail label="DP" value={customer.loanDetails?.dp} />
                <Detail label="PAN" value={customer.loanDetails?.pan} />
                <Detail
                    label="PAY OUT"
                    value={customer.loanDetails?.payout}
                />
            </Section>

            {/* Bank Details */}
            <Section title="Bank Details">
                <Detail
                    label="Bank Name"
                    value={customer.bankDetails?.bankName}
                />
                <Detail
                    label="IFSC Code"
                    value={customer.bankDetails?.ifscCode}
                />
            </Section>

            {/* Record Information */}
            <Section title="Record Information">
                <Detail
                    label="Created At"
                    value={formatDate(customer.createdAt)}
                />
                <Detail
                    label="Last Updated"
                    value={formatDate(customer.updatedAt)}
                />
            </Section>
            {/* Delete Customer */}
            <div className="flex justify-end rounded-xl border bg-card p-5">
                <button
                    type="button"
                    onClick={handleDelete}
                    className="rounded-md bg-destructive px-5 py-2.5 text-sm font-medium text-white hover:opacity-90"
                >
                    Delete Customer
                </button>
            </div>
        </div>
        
    );
}
