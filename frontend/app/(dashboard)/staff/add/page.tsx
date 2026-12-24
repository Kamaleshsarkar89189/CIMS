
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, UserPlus } from "lucide-react";

import {
    createStaff,
    type CreateStaffData,
} from "@/services/staffService";

export default function AddStaffPage() {
    const router = useRouter();

    const [formData, setFormData] = useState<CreateStaffData>({
        name: "",
        email: "",
        password: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setLoading(true);
        setError("");
        setSuccess("");

        try {
            await createStaff(formData);

            setSuccess("Staff account created successfully!");

            setTimeout(() => {
                router.push("/staff");
                router.refresh();
            }, 1000);
        } catch (err: any) {
            console.error("Staff creation error:", err);

            setError(
                err.response?.data?.message ||
                "Unable to create staff account."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="mx-auto max-w-2xl space-y-6">

            {/* Header */}
            <div>
                <Link
                    href="/staff"
                    className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
                >
                    <ArrowLeft size={16} />
                    Back to Staff
                </Link>

                <h1 className="mt-4 text-2xl font-bold tracking-tight">
                    Add Staff Member
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    Create a new staff account for your system.
                </p>
            </div>

            {/* Form */}
            <form
                onSubmit={handleSubmit}
                className="space-y-5 rounded-xl border bg-card p-6"
            >
                {error && (
                    <div className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="rounded-md border border-green-500/30 bg-green-500/5 p-3 text-sm text-green-600">
                        {success}
                    </div>
                )}

                {/* Name */}
                <div className="space-y-2">
                    <label htmlFor="name" className="text-sm font-medium">
                        Full Name *
                    </label>

                    <input
                        id="name"
                        name="name"
                        type="text"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter staff name"
                        required
                        minLength={2}
                        maxLength={100}
                        className="w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>

                {/* Email */}
                <div className="space-y-2">
                    <label htmlFor="email" className="text-sm font-medium">
                        Email Address *
                    </label>

                    <input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="staff@example.com"
                        required
                        className="w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                    />
                </div>

                {/* Password */}
                <div className="space-y-2">
                    <label htmlFor="password" className="text-sm font-medium">
                        Password *
                    </label>

                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Create a strong password"
                        required
                        minLength={8}
                        className="w-full rounded-md border bg-background px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary"
                    />

                    <p className="text-xs text-muted-foreground">
                        Use at least 8 characters.
                    </p>
                </div>

                {/* Buttons */}
                <div className="flex justify-end gap-3 border-t pt-5">
                    <Link
                        href="/staff"
                        className="rounded-md border px-4 py-2.5 text-sm font-medium hover:bg-muted"
                    >
                        Cancel
                    </Link>

                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <UserPlus size={16} />
                        {loading ? "Creating..." : "Create Staff"}
                    </button>
                </div>
            </form>
        </div>
    );
}
