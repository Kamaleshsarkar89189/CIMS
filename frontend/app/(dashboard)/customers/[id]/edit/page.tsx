
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import CustomerForm from "@/components/customers/CustomerForm";
import { getCustomerById } from "@/services/customerService";
import type { Customer } from "@/types/customer";

export default function EditCustomerPage() {
    const params = useParams();
    const router = useRouter();

    const id = params.id as string;

    const [customer, setCustomer] = useState<Customer | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getCustomerById(id);
                setCustomer(data);
            } catch (error) {
                console.error("Failed to fetch customer:", error);
                setError("Unable to load customer information.");
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchCustomer();
        }
    }, [id]);

    const handleSuccess = () => {
        router.push(`/customers/${id}`);
        router.refresh();
    };

    if (loading) {
        return (
            <div className="p-6 text-center">
                Loading customer information...
            </div>
        );
    }

    if (error || !customer) {
        return (
            <div className="space-y-4 p-6">
                <p className="text-red-500">
                    {error || "Customer not found."}
                </p>

                <button
                    onClick={() => router.push("/customers")}
                    className="rounded-md border px-4 py-2"
                >
                    Back to Customers
                </button>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6">
            <CustomerForm
                customer={customer}
                onSuccess={handleSuccess}
            />
        </div>
    );
}
