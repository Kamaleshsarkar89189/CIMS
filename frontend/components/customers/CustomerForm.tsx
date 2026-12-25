
"use client";

import { useEffect, useState } from "react";
import {
    useForm,
    useFieldArray,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
    customerSchema,
    type CustomerFormInput,
    type CustomerFormValues,
} from "@/lib/validations/customerSchema";

import {
    createCustomer,
    updateCustomer,
} from "@/services/customerService";

import type { Customer } from "@/types/customer";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";

interface CustomerFormProps {
    onSuccess?: () => void;
    customer?: Customer;
}

export default function CustomerForm({
    onSuccess,
    customer,
}: CustomerFormProps) {
    const [loading, setLoading] = useState(false);
    const [profilePreview, setProfilePreview] = useState("");
    const [rcPreview, setRcPreview] = useState("");
    const [errorMessage, setErrorMessage] = useState("");

    const {
        register,
        control,
        handleSubmit,
        setValue,
        reset,
        formState: { errors },
    } = useForm<CustomerFormInput, unknown, CustomerFormValues>({
        resolver: zodResolver(customerSchema),
        defaultValues: {
            referenceContacts: [],
            emiDetails: {},
            loanDetails: {},
            bankDetails: {},
        },
    });

    const {
        fields: referenceFields,
        append,
        remove,
    } = useFieldArray({
        control,
        name: "referenceContacts",
    });
    useEffect(() => {
        if (!customer) return;

        reset({
            name: customer.name,
            fatherName: customer.fatherName ?? "",
            phone: customer.phone,
            age: customer.age,
            gender: customer.gender,
            address: customer.address ?? "",
            place: customer.place ?? "",
            notes: customer.notes ?? "",

            showroomName: customer.showroomName ?? "",
            saleDate: customer.saleDate
                ? customer.saleDate.slice(0, 10)
                : "",

            agreementNumber: customer.agreementNumber ?? "",
            applicantId: customer.applicantId ?? "",

            model: customer.model ?? "",
            diAmount: customer.diAmount,

            emiDetails: {
                amount: customer.emiDetails?.amount,
                startingDate: customer.emiDetails?.startingDate?.slice(0, 10),
                endingDate: customer.emiDetails?.endingDate?.slice(0, 10),
            },

            referenceContacts: customer.referenceContacts ?? [],

            rcNumber: customer.rcNumber ?? "",

            loanDetails: {
                orp: customer.loanDetails?.orp,
                mr: customer.loanDetails?.mr,
                systemCharges: customer.loanDetails?.systemCharges,
                loanAmount: customer.loanDetails?.loanAmount,
                ltv: customer.loanDetails?.ltv,
                flatRateOfInterest: customer.loanDetails?.flatRateOfInterest,
                customerIRR: customer.loanDetails?.customerIRR,
                dp: customer.loanDetails?.dp,
                pan: customer.loanDetails?.pan ?? "",
                payout: customer.loanDetails?.payout,
            },

            bankDetails: {
                bankName: customer.bankDetails?.bankName ?? "",
                ifscCode: customer.bankDetails?.ifscCode ?? "",
            },
        });

        setProfilePreview(customer.profileImage?.url ?? "");
        setRcPreview(customer.rcImage?.url ?? "");
    }, [customer, reset]);

    const handleImageChange = (
        event: React.ChangeEvent<HTMLInputElement>,
        field: "profileImage" | "rcImage"
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setErrorMessage("Only JPG, PNG and WEBP images are allowed.");
            event.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setErrorMessage("Each image must be smaller than 5MB.");
            event.target.value = "";
            return;
        }

        setErrorMessage("");

        setValue(field, file, {
            shouldValidate: true,
        });

        const preview = URL.createObjectURL(file);

        if (field === "profileImage") {
            setProfilePreview(preview);
        } else {
            setRcPreview(preview);
        }
    };

    const onSubmit = async (data: CustomerFormValues) => {
        try {
            setLoading(true);
            setErrorMessage("");

            if (customer) {
                await updateCustomer(customer._id, data);
                alert("Customer updated successfully!");
            } else {
                await createCustomer(data);
                alert("Customer created successfully!");
            }

            onSuccess?.();
        } catch (error: unknown) {
            console.error("Customer operation failed:", error);

            setErrorMessage(
                customer
                    ? "Unable to update customer. Please try again."
                    : "Unable to create customer. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const Section = ({
        title,
        children,
    }: {
        title: string;
        children: React.ReactNode;
    }) => (
        <section className="space-y-5 rounded-xl border bg-card p-5">
            <h2 className="text-lg font-semibold">{title}</h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {children}
            </div>
        </section>
    );

    const Field = ({
        label,
        name,
        type = "text",
        placeholder,
        step,
    }: {
        label: string;
        name: string;
        type?: string;
        placeholder?: string;
        step?: string;
    }) => {
        const fieldError = name
            .split(".")
            .reduce(
                (current: any, key) => current?.[key],
                errors
            );

        return (
            <div className="space-y-2">
                <Label htmlFor={name}>{label}</Label>
                <Input
                    id={name}
                    type={type}
                    step={step}
                    placeholder={placeholder || `Enter ${label.toLowerCase()}`}
                    {...register(name as any)}
                />
                {fieldError?.message && (
                    <p className="text-sm text-red-500">
                        {String(fieldError.message)}
                    </p>
                )}
            </div>
        );
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="mx-auto max-w-5xl space-y-6 pb-10"
        >
            <div>
                <h1 className="text-2xl font-bold">
                    {customer ? "Edit Customer" : "Add New Customer"}
                </h1>

                <p className="mt-1 text-sm text-muted-foreground">
                    {customer
                        ? "Update customer, vehicle and loan information."
                        : "Enter customer, vehicle and loan information."}
                </p>
            </div>

            {/* CUSTOMER INFORMATION */}
            <Section title="Customer Information">
                <Field label="Customer Name" name="name" />
                <Field label="Father Name" name="fatherName" />
                <Field label="Phone Number" name="phone" />
                <Field label="Age" name="age" type="number" />

                <div className="space-y-2">
                    <Label>Gender</Label>
                    <select
                        {...register("gender")}
                        className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                    >
                        <option value="">Select gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                        <option value="Prefer not to say">
                            Prefer not to say
                        </option>
                    </select>
                </div>

                <Field label="Address" name="address" />
                <Field label="Place" name="place" />

                <div className="space-y-2 md:col-span-2">
                    <Label>Customer Profile Picture</Label>
                    <Input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) =>
                            handleImageChange(event, "profileImage")
                        }
                    />
                    {profilePreview && (
                        <img
                            src={profilePreview}
                            alt="Customer preview"
                            className="h-24 w-24 rounded-full border object-cover"
                        />
                    )}
                </div>
            </Section>

            {/* SHOWROOM INFORMATION */}
            <Section title="Showroom and Sale Information">
                <Field label="Showroom Name" name="showroomName" />
                <Field label="Sale Date" name="saleDate" type="date" />
            </Section>

            {/* VEHICLE INFORMATION */}
            <Section title="Vehicle and Agreement Information">
                <Field label="Agreement Number" name="agreementNumber" />
                <Field label="Applicant ID / Lead ID" name="applicantId" />
                <Field label="Model" name="model" />
                <Field label="DI Amount" name="diAmount" type="number" />
            </Section>

            {/* EMI INFORMATION */}
            <Section title="EMI Information">
                <Field label="EMI Amount" name="emiDetails.amount" type="number" />
                <Field label="Starting Date" name="emiDetails.startingDate" type="date" />
                <Field label="Ending Date" name="emiDetails.endingDate" type="date" />
            </Section>

            {/* REFERENCE CONTACTS */}
            <section className="space-y-5 rounded-xl border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-semibold">
                        Reference Contacts
                    </h2>

                    <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                            append({ name: "", phone: "" })
                        }
                    >
                        Add Reference
                    </Button>
                </div>

                {referenceFields.map((field, index) => (
                    <div
                        key={field.id}
                        className="grid grid-cols-1 items-end gap-4 rounded-lg border p-4 md:grid-cols-2"
                    >
                        <Field
                            label="Reference Name"
                            name={`referenceContacts.${index}.name`}
                        />

                        <Field
                            label="Reference Phone"
                            name={`referenceContacts.${index}.phone`}
                        />

                        <Button
                            type="button"
                            variant="destructive"
                            onClick={() => remove(index)}
                            className="md:col-span-2 md:justify-self-end"
                        >
                            Remove Reference
                        </Button>
                    </div>
                ))}
            </section>

            {/* RC INFORMATION */}
            <Section title="RC Information">
                <Field label="RC Number" name="rcNumber" />

                <div className="space-y-2">
                    <Label>RC Image</Label>
                    <Input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={(event) =>
                            handleImageChange(event, "rcImage")
                        }
                    />

                    {rcPreview && (
                        <img
                            src={rcPreview}
                            alt="RC preview"
                            className="h-28 w-40 rounded-md border object-cover"
                        />
                    )}
                </div>
            </Section>

            {/* LOAN INFORMATION */}
            <Section title="Loan Details">
                <Field label="ORP" name="loanDetails.orp" type="number" />
                <Field label="MR" name="loanDetails.mr" type="number" />
                <Field label="System Charges" name="loanDetails.systemCharges" type="number" />
                <Field label="Loan Amount" name="loanDetails.loanAmount" type="number" />

                <Field
                    label="LTV"
                    name="loanDetails.ltv"
                    type="number"
                    step="any"
                />

                <Field
                    label="Flat Rate of Interest"
                    name="loanDetails.flatRateOfInterest"
                    type="number"
                    step="any"
                />

                <Field
                    label="Customer IRR"
                    name="loanDetails.customerIRR"
                    type="number"
                    step="any"
                />

                <Field label="DP" name="loanDetails.dp" type="number" />
                <Field label="PAN" name="loanDetails.pan" />

                <Field
                    label="PAY OUT"
                    name="loanDetails.payout"
                    type="number"
                    step="any"
                />
            </Section>

            {/* BANK INFORMATION */}
            <Section title="Bank Details">
                <Field label="Bank Name" name="bankDetails.bankName" />
                <Field label="IFSC Code" name="bankDetails.ifscCode" />
            </Section>

            {/* ADDITIONAL INFORMATION */}
            <Section title="Additional Information">
                <div className="md:col-span-2 space-y-2">
                    <Label>Notes</Label>
                    <textarea
                        {...register("notes")}
                        rows={4}
                        className="w-full rounded-md border bg-background p-3 text-sm"
                        placeholder="Additional customer information..."
                    />
                </div>
            </Section>

            {errorMessage && (
                <p className="rounded-md bg-red-50 p-3 text-sm text-red-600">
                    {errorMessage}
                </p>
            )}

            <div className="flex justify-end gap-3">
                <Link
                    href="/dashboard"
                    className="rounded-lg border px-5 py-2.5 text-center text-sm font-medium hover:bg-muted"
                >
                    Cancel
                </Link>

                <Button
                    type="submit"
                    disabled={loading}
                    className="min-w-40"
                >
                    {loading
                        ? customer
                            ? "Updating Customer..."
                            : "Creating Customer..."
                        : customer
                            ? "Update Customer"
                            : "Create Customer"}
                </Button>
            </div>
        </form>
    );
}
