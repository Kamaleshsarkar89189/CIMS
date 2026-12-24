
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
    getCustomerById,
    updateCustomer,
} from "@/services/customerService";

const initialFormData = {
    name: "",
    phone: "",
    age: "",
    gender: "",
    place: "",
    wardNumber: "",
    address: "",
    notes: "",
};

export default function EditCustomerPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [formData, setFormData] = useState(initialFormData);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchCustomer = async () => {
            try {
                const customer = await getCustomerById(id);

                setFormData({
                    name: customer.name ?? "",
                    phone: customer.phone ?? "",
                    age: customer.age != null ? String(customer.age) : "",
                    gender: customer.gender ?? "",
                    place: customer.place ?? "",
                    wardNumber: customer.wardNumber ?? "",
                    address: customer.address ?? "",
                    notes: customer.notes ?? "",
                });
            } catch (err: any) {
                setError(
                    err.response?.data?.message || "Failed to load customer."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCustomer();
    }, [id]);

    const handleChange = (
        e: React.ChangeEvent<
            HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >
    ) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();
        setSaving(true);
        setError("");

        try {
            await updateCustomer(id, {
                name: formData.name,
                phone: formData.phone,
                age: formData.age ? Number(formData.age) : undefined,
                gender: formData.gender || undefined,
                place: formData.place,
                wardNumber: formData.wardNumber,
                address: formData.address,
                notes: formData.notes,
            });

            router.push(`/customers/${id}`);
        } catch (err: any) {
            setError(
                err.response?.data?.message || "Failed to update customer."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-6">Loading customer details...</div>;
    }

    if (error && !formData.name) {
        return (
            <div className="space-y-4 p-6">
                <p className="text-red-500">{error}</p>
                <Link href="/customers" className="text-blue-600 hover:underline">
                    Back to Customers
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6">
            <div>
                <Link
                    href={`/customers/${id}`}
                    className="text-sm text-blue-600 hover:underline"
                >
                    ← Back to Customer Details
                </Link>

                <h1 className="mt-3 text-2xl font-bold">Edit Customer</h1>
                <p className="text-sm text-gray-500">
                    Update the customer's information.
                </p>
            </div>

            {error && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                    {error}
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className="space-y-5 rounded-xl border bg-white p-6 shadow-sm dark:bg-gray-900"
            >
                <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Full Name *
                        </label>
                        <input
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                            className="w-full rounded-md border p-2 dark:bg-gray-800"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Phone Number *
                        </label>
                        <input
                            name="phone"
                            value={formData.phone}
                            onChange={handleChange}
                            required
                            className="w-full rounded-md border p-2 dark:bg-gray-800"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Age
                        </label>
                        <input
                            type="number"
                            name="age"
                            min="0"
                            value={formData.age}
                            onChange={handleChange}
                            className="w-full rounded-md border p-2 dark:bg-gray-800"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Gender
                        </label>
                        <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleChange}
                            className="w-full rounded-md border p-2 dark:bg-gray-800"
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                            <option value="Prefer not to say">
                                Prefer not to say
                            </option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Place
                        </label>
                        <input
                            name="place"
                            value={formData.place}
                            onChange={handleChange}
                            className="w-full rounded-md border p-2 dark:bg-gray-800"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium">
                            Ward Number
                        </label>
                        <input
                            name="wardNumber"
                            value={formData.wardNumber}
                            onChange={handleChange}
                            className="w-full rounded-md border p-2 dark:bg-gray-800"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Address
                    </label>
                    <textarea
                        name="address"
                        rows={3}
                        value={formData.address}
                        onChange={handleChange}
                        className="w-full rounded-md border p-2 dark:bg-gray-800"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium">
                        Notes
                    </label>
                    <textarea
                        name="notes"
                        rows={3}
                        value={formData.notes}
                        onChange={handleChange}
                        className="w-full rounded-md border p-2 dark:bg-gray-800"
                    />
                </div>

                <div className="flex flex-wrap justify-end gap-3">
                    <Link
                        href={`/customers/${id}`}
                        className="rounded-md border px-5 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={saving}
                        className="rounded-md bg-blue-600 px-5 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {saving ? "Updating..." : "Update Customer"}
                    </button>
                </div>
            </form>
        </div>
    );
}
