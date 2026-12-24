
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  UserPlus,
  RefreshCw,
  AlertCircle,
  Users,
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

import {
  getCustomers,
  deleteCustomer,
  type Customer,
  type CustomerPagination,
} from "@/services/customerService";

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [pagination, setPagination] =
    useState<CustomerPagination | null>(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCustomers = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getCustomers({
        page,
        limit: 10,
        search: search.trim() || undefined,
        sort: "newest",
      });

      console.log("Customer API result:", result);
      console.log("Pagination:", result.pagination);

      setCustomers(result.customers);
      setPagination(result.pagination);
    } catch (err) {
      console.error("Customers fetching error:", err);
      setError("Unable to load customers. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this customer?"
    );

    if (!confirmed) return;

    try {
      await deleteCustomer(id);
      await fetchCustomers();
    } catch (err: any) {
      console.error("Customer deletion error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to delete customer. Please try again."
      );
    }
  };
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Customers
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage and view all registered customers.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchCustomers}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            href="/customers/add"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <UserPlus size={16} />
            Add Customer
          </Link>
        </div>
      </div>

      {/* Total Customers */}
      <div className="rounded-xl border bg-card p-5">
        <div className="flex items-center gap-4">
          <div className="rounded-lg bg-primary/10 p-3 text-primary">
            <Users size={24} />
          </div>

          <div>
            <p className="text-sm text-muted-foreground">
              Total Customers
            </p>
            <h2 className="text-2xl font-bold">
              {pagination?.totalCustomers ?? 0}
            </h2>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="rounded-xl border bg-card p-4">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search customers..."
            className="w-full rounded-lg border bg-background py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/30 p-4">
          <AlertCircle size={20} className="text-destructive" />
          <p className="flex-1 text-sm text-destructive">
            {error}
          </p>
          <button
            onClick={fetchCustomers}
            className="text-sm font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Customer Table */}
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b p-5">
          <h2 className="font-semibold">Customer Directory</h2>
          <p className="text-sm text-muted-foreground">
            View and manage your customer records.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-12">
            <RefreshCw
              size={25}
              className="animate-spin text-primary"
            />
            <p className="mt-3 text-sm text-muted-foreground">
              Loading customers...
            </p>
          </div>
        ) : customers.length === 0 ? (
          <div className="p-12 text-center">
            <Users
              size={35}
              className="mx-auto text-muted-foreground"
            />
            <h3 className="mt-3 font-semibold">
              No customers found
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try another search or add a new customer.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-muted/50 text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3 font-medium">Name</th>
                    <th className="px-5 py-3 font-medium">Phone</th>
                    <th className="px-5 py-3 font-medium">Age</th>
                    <th className="px-5 py-3 font-medium">Gender</th>
                    <th className="px-5 py-3 font-medium">Ward</th>
                    <th className="px-5 py-3 text-right font-medium">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y">
                  {customers.map((customer) => (
                    <tr
                      key={customer._id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-medium">
                        {customer.name}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {customer.phone}
                      </td>

                      <td className="px-5 py-4">
                        {customer.age ?? "—"}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        {customer.gender ?? "—"}
                      </td>

                      <td className="px-5 py-4">
                        {customer.wardNumber ?? "—"}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/customers/${customer._id}`}
                            title="View customer"
                            className="rounded-md border p-2 hover:bg-muted"
                          >
                            <Eye size={16} />
                          </Link>

                          <Link
                            href={`/customers/${customer._id}/edit`}
                            title="Edit customer"
                            className="rounded-md border p-2 hover:bg-muted"
                          >
                            <Pencil size={16} />
                          </Link>
                          <button
                            type="button"
                            title="Delete customer"
                            onClick={() => handleDelete(customer._id)}
                            className="rounded-md border p-2 text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t p-4">
              <p className="text-sm text-muted-foreground">
                Page {pagination?.currentPage ?? page} of{" "}
                {pagination?.totalPages ?? 1}
                {" · "}
                    {pagination?.totalCustomers ?? customers.length} customers
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="inline-flex items-center gap-1 rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={
                    page >= (pagination?.totalPages ?? 1) || loading
                  }
                  onClick={() => setPage((prev) => prev + 1)}
                  className="inline-flex items-center gap-1 rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
