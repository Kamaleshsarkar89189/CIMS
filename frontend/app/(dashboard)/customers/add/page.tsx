
// "use client";

// import Link from "next/link";
// import { ArrowLeft, UserPlus } from "lucide-react";

// export default function AddCustomerPage() {
//     return (
//         <div className="mx-auto max-w-4xl space-y-6">
//             {/* Page Header */}
//             <div className="flex items-center gap-3">
//                 <Link
//                     href="/dashboard"
//                     className="rounded-lg border p-2 hover:bg-muted"
//                 >
//                     <ArrowLeft size={20} />
//                 </Link>

//                 <div>
//                     <h1 className="text-2xl font-bold tracking-tight">
//                         Add Customer
//                     </h1>
//                     <p className="text-sm text-muted-foreground">
//                         Enter the customer's information below.
//                     </p>
//                 </div>
//             </div>

//             {/* Customer Form */}
//             <div className="rounded-xl border bg-card p-6 shadow-sm">
//                 <div className="mb-6 flex items-center gap-3">
//                     <div className="rounded-lg bg-primary/10 p-3 text-primary">
//                         <UserPlus size={24} />
//                     </div>

//                     <div>
//                         <h2 className="font-semibold">Customer Information</h2>
//                         <p className="text-sm text-muted-foreground">
//                             Fields marked with * are required.
//                         </p>
//                     </div>
//                 </div>

//                 <form className="space-y-6">
//                     <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//                         <div className="space-y-2">
//                             <label htmlFor="name" className="text-sm font-medium">
//                                 Customer Name *
//                             </label>
//                             <input
//                                 id="name"
//                                 name="name"
//                                 type="text"
//                                 required
//                                 placeholder="Enter customer name"
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             />
//                         </div>

//                         <div className="space-y-2">
//                             <label htmlFor="phone" className="text-sm font-medium">
//                                 Phone Number *
//                             </label>
//                             <input
//                                 id="phone"
//                                 name="phone"
//                                 type="tel"
//                                 required
//                                 placeholder="Enter phone number"
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             />
//                         </div>

//                         <div className="space-y-2">
//                             <label htmlFor="age" className="text-sm font-medium">
//                                 Age
//                             </label>
//                             <input
//                                 id="age"
//                                 name="age"
//                                 type="number"
//                                 min="0"
//                                 max="120"
//                                 placeholder="Enter age"
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             />
//                         </div>

//                         <div className="space-y-2">
//                             <label htmlFor="gender" className="text-sm font-medium">
//                                 Gender
//                             </label>
//                             <select
//                                 id="gender"
//                                 name="gender"
//                                 defaultValue=""
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             >
//                                 <option value="" disabled>Select gender</option>
//                                 <option value="male">Male</option>
//                                 <option value="female">Female</option>
//                                 <option value="other">Other</option>
//                                 <option value="preferNotToSay">Prefer not to say</option>
//                             </select>
//                         </div>

//                         <div className="space-y-2">
//                             <label htmlFor="place" className="text-sm font-medium">
//                                 Place
//                             </label>
//                             <input
//                                 id="place"
//                                 name="place"
//                                 type="text"
//                                 placeholder="Enter place"
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             />
//                         </div>

//                         <div className="space-y-2">
//                             <label htmlFor="wardNumber" className="text-sm font-medium">
//                                 Ward Number
//                             </label>
//                             <input
//                                 id="wardNumber"
//                                 name="wardNumber"
//                                 type="text"
//                                 placeholder="Enter ward number"
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             />
//                         </div>
//                     </div>

//                     <div className="space-y-2">
//                         <label htmlFor="address" className="text-sm font-medium">
//                             Full Address
//                         </label>
//                         <textarea
//                             id="address"
//                             name="address"
//                             rows={3}
//                             placeholder="Enter complete address"
//                             className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                         />
//                     </div>

//                     <div className="space-y-2">
//                         <label htmlFor="notes" className="text-sm font-medium">
//                             Additional Notes
//                         </label>
//                         <textarea
//                             id="notes"
//                             name="notes"
//                             rows={3}
//                             placeholder="Enter any additional information"
//                             className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                         />
//                     </div>

//                     <div className="flex flex-col-reverse justify-end gap-3 border-t pt-5 sm:flex-row">
//                         <Link
//                             href="/dashboard"
//                             className="rounded-lg border px-5 py-2.5 text-center text-sm font-medium hover:bg-muted"
//                         >
//                             Cancel
//                         </Link>

//                         <button
//                             type="submit"
//                             className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90"
//                         >
//                             Add Customer
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// }



// "use client";

// import { useState } from "react";
// import { useRouter } from "next/navigation";
// import Link from "next/link";
// import { ArrowLeft, UserPlus, Loader2 } from "lucide-react";
// import {
//     createCustomer,
//     type CreateCustomerData,
// } from "@/services/customerService";

// export default function AddCustomerPage() {
//     const router = useRouter();

//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");
//     const [success, setSuccess] = useState("");

//     const [formData, setFormData] = useState({
//         name: "",
//         phone: "",
//         age: "",
//         gender: "",
//         place: "",
//         wardNumber: "",
//         address: "",
//         notes: "",
//     });

//     const handleChange = (
//         e: React.ChangeEvent<
//             HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
//         >
//     ) => {
//         const { name, value } = e.target;

//         setFormData((prev) => ({
//             ...prev,
//             [name]: value,
//         }));
//     };

//     const handleSubmit = async (
//         e: React.FormEvent<HTMLFormElement>
//     ) => {
//         e.preventDefault();

//         setError("");
//         setSuccess("");

//         if (!formData.name.trim() || !formData.phone.trim()) {
//             setError("Customer name and phone number are required.");
//             return;
//         }

//         try {
//             setLoading(true);

//             const customerData: CreateCustomerData = {
//                 name: formData.name.trim(),
//                 phone: formData.phone.trim(),
//                 ...(formData.age !== "" && {
//                     age: Number(formData.age),
//                 }),
//                 ...(formData.gender && {
//                     gender: formData.gender,
//                 }),
//                 ...(formData.place.trim() && {
//                     place: formData.place.trim(),
//                 }),
//                 ...(formData.wardNumber.trim() && {
//                     wardNumber: formData.wardNumber.trim(),
//                 }),
//                 ...(formData.address.trim() && {
//                     address: formData.address.trim(),
//                 }),
//                 ...(formData.notes.trim() && {
//                     notes: formData.notes.trim(),
//                 }),
//             };

//             await createCustomer(customerData);

//             setSuccess("Customer added successfully!");

//             setTimeout(() => {
//                 router.push("/customers");
//             }, 1000);
//         } catch (err: unknown) {
//             console.error("Create customer error:", err);

//             if (err && typeof err === "object" && "response" in err) {
//                 const axiosError = err as {
//                     response?: {
//                         status?: number;
//                         data?: unknown;
//                     };
//                 };

//                 console.log("Status:", axiosError.response?.status);
//                 console.log("Backend response:", axiosError.response?.data);
//             }

//             setError("Unable to add customer. Please check the submitted details.");
//         } finally {
//             setLoading(false);
//         }
//     };

//     return (
//         <div className="mx-auto max-w-4xl space-y-6">
//             <div className="flex items-center gap-3">
//                 <Link
//                     href="/dashboard"
//                     className="rounded-lg border p-2 hover:bg-muted"
//                 >
//                     <ArrowLeft size={20} />
//                 </Link>

//                 <div>
//                     <h1 className="text-2xl font-bold tracking-tight">
//                         Add Customer
//                     </h1>
//                     <p className="text-sm text-muted-foreground">
//                         Enter the customer's information below.
//                     </p>
//                 </div>
//             </div>

//             <div className="rounded-xl border bg-card p-6 shadow-sm">
//                 <div className="mb-6 flex items-center gap-3">
//                     <div className="rounded-lg bg-primary/10 p-3 text-primary">
//                         <UserPlus size={24} />
//                     </div>

//                     <div>
//                         <h2 className="font-semibold">
//                             Customer Information
//                         </h2>
//                         <p className="text-sm text-muted-foreground">
//                             Fields marked with * are required.
//                         </p>
//                     </div>
//                 </div>

//                 {error && (
//                     <div className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
//                         {error}
//                     </div>
//                 )}

//                 {success && (
//                     <div className="mb-5 rounded-lg border border-green-500/30 bg-green-500/10 p-3 text-sm text-green-700">
//                         {success}
//                     </div>
//                 )}

//                 <form onSubmit={handleSubmit} className="space-y-6">
//                     <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
//                         <div className="space-y-2">
//                             <label htmlFor="name" className="text-sm font-medium">
//                                 Customer Name *
//                             </label>
//                             <input
//                                 id="name"
//                                 name="name"
//                                 value={formData.name}
//                                 onChange={handleChange}
//                                 required
//                                 placeholder="Enter customer name"
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             />
//                         </div>

//                         <div className="space-y-2">
//                             <label htmlFor="phone" className="text-sm font-medium">
//                                 Phone Number *
//                             </label>
//                             <input
//                                 id="phone"
//                                 name="phone"
//                                 type="tel"
//                                 value={formData.phone}
//                                 onChange={handleChange}
//                                 required
//                                 placeholder="Enter phone number"
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             />
//                         </div>

//                         <div className="space-y-2">
//                             <label htmlFor="age" className="text-sm font-medium">
//                                 Age
//                             </label>
//                             <input
//                                 id="age"
//                                 name="age"
//                                 type="number"
//                                 min="0"
//                                 max="120"
//                                 value={formData.age}
//                                 onChange={handleChange}
//                                 placeholder="Enter age"
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             />
//                         </div>

//                         <div className="space-y-2">
//                             <label htmlFor="gender" className="text-sm font-medium">
//                                 Gender
//                             </label>
//                             <select
//                                 id="gender"
//                                 name="gender"
//                                 value={formData.gender}
//                                 onChange={handleChange}
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             >
//                                 <option value="">Select gender</option>
//                                 <option value="Male">Male</option>
//                                 <option value="Female">Female</option>
//                                 <option value="Other">Other</option>
//                                 <option value="Prefer not to say">
//                                     Prefer not to say
//                                 </option>
//                             </select>
//                         </div>

//                         <div className="space-y-2">
//                             <label htmlFor="place" className="text-sm font-medium">
//                                 Place
//                             </label>
//                             <input
//                                 id="place"
//                                 name="place"
//                                 value={formData.place}
//                                 onChange={handleChange}
//                                 placeholder="Enter place"
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             />
//                         </div>

//                         <div className="space-y-2">
//                             <label
//                                 htmlFor="wardNumber"
//                                 className="text-sm font-medium"
//                             >
//                                 Ward Number
//                             </label>
//                             <input
//                                 id="wardNumber"
//                                 name="wardNumber"
//                                 value={formData.wardNumber}
//                                 onChange={handleChange}
//                                 placeholder="Enter ward number"
//                                 className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                             />
//                         </div>
//                     </div>

//                     <div className="space-y-2">
//                         <label htmlFor="address" className="text-sm font-medium">
//                             Full Address
//                         </label>
//                         <textarea
//                             id="address"
//                             name="address"
//                             rows={3}
//                             value={formData.address}
//                             onChange={handleChange}
//                             placeholder="Enter complete address"
//                             className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                         />
//                     </div>

//                     <div className="space-y-2">
//                         <label htmlFor="notes" className="text-sm font-medium">
//                             Additional Notes
//                         </label>
//                         <textarea
//                             id="notes"
//                             name="notes"
//                             rows={3}
//                             value={formData.notes}
//                             onChange={handleChange}
//                             placeholder="Enter additional information"
//                             className="w-full rounded-lg border bg-background px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
//                         />
//                     </div>

//                     <div className="flex flex-col-reverse justify-end gap-3 border-t pt-5 sm:flex-row">
//                         <Link
//                             href="/dashboard"
//                             className="rounded-lg border px-5 py-2.5 text-center text-sm font-medium hover:bg-muted"
//                         >
//                             Cancel
//                         </Link>

//                         <button
//                             type="submit"
//                             disabled={loading}
//                             className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
//                         >
//                             {loading ? (
//                                 <>
//                                     <Loader2 size={16} className="animate-spin" />
//                                     Adding Customer...
//                                 </>
//                             ) : (
//                                 <>
//                                     <UserPlus size={16} />
//                                     Add Customer
//                                 </>
//                             )}
//                         </button>
//                     </div>
//                 </form>
//             </div>
//         </div>
//     );
// }



"use client";

import { useRouter } from "next/navigation";
import CustomerForm from "@/components/customers/CustomerForm";

export default function AddCustomerPage() {
    const router = useRouter();

    const handleSuccess = () => {
        router.push("/customers");
        router.refresh();
    };

    return (
        <div className="p-6">
            <CustomerForm onSuccess={handleSuccess} />
        </div>
    );
}
