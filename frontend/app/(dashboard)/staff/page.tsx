
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Users,
  UserPlus,
  RefreshCw,
  UserX,
  Mail,
  CalendarDays,
} from "lucide-react";

import {
  getAllStaff,
  deactivateStaff,
  type Staff,
} from "@/services/staffService";
import { useRouter } from "next/navigation";

export default function StaffPage() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  const fetchStaff = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAllStaff();
      setStaff(result);
    } catch (err) {
      console.error("Staff fetching error:", err);
      setError("Unable to load staff members.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStaff();
  }, [fetchStaff]);

  const handleDeactivate = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to deactivate this staff account?"
    );

    if (!confirmed) return;

    try {
      await deactivateStaff(id);
      await fetchStaff();
    } catch (err) {
      console.error("Staff deactivation error:", err);
      alert("Unable to deactivate staff account.");
    }
  };

  const totalStaff = staff.length;
  const activeStaff = staff.filter((member) => member.isActive).length;
  const inactiveStaff = totalStaff - activeStaff;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Staff Management
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage staff accounts and their access.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={fetchStaff}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-muted disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => router.push("/staff/add")}
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:opacity-90"
          >
            <UserPlus size={16} />
            Add Staff
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Total Staff
            </p>
            <Users size={20} className="text-primary" />
          </div>
          <h2 className="mt-3 text-3xl font-bold">
            {loading ? "..." : totalStaff}
          </h2>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Active Staff
            </p>
            <Users size={20} className="text-green-600" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-green-600">
            {loading ? "..." : activeStaff}
          </h2>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Inactive Staff
            </p>
            <UserX size={20} className="text-destructive" />
          </div>
          <h2 className="mt-3 text-3xl font-bold text-destructive">
            {loading ? "..." : inactiveStaff}
          </h2>
        </div>

      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-destructive/30 p-4 text-sm text-destructive">
          {error}
          <button
            onClick={fetchStaff}
            className="ml-3 underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Staff Table */}
      <div className="overflow-hidden rounded-xl border bg-card">

        <div className="border-b p-5">
          <h2 className="font-semibold">Staff Directory</h2>
          <p className="text-sm text-muted-foreground">
            All registered staff members.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-3 p-12">
            <RefreshCw size={20} className="animate-spin" />
            <span className="text-sm text-muted-foreground">
              Loading staff...
            </span>
          </div>
        ) : staff.length === 0 ? (
          <div className="p-12 text-center">
            <Users
              size={35}
              className="mx-auto text-muted-foreground"
            />
            <h3 className="mt-3 font-semibold">
              No staff members found
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Create your first staff account.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-5 py-3 font-medium">Name</th>
                  <th className="px-5 py-3 font-medium">Email</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 text-right font-medium">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {staff.map((member) => (
                  <tr
                    key={member._id}
                    className="hover:bg-muted/30"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-medium">
                      {member.name}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="inline-flex items-center gap-2">
                        <Mail size={14} className="text-muted-foreground" />
                        {member.email}
                      </span>
                    </td>

                    <td className="px-5 py-4 capitalize">
                      {member.role}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${member.isActive
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                          }`}
                      >
                        {member.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4">
                      <span className="inline-flex items-center gap-2 text-muted-foreground">
                        <CalendarDays size={14} />
                        {new Date(member.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end">
                        {member.isActive && (
                          <button
                            type="button"
                            title="Deactivate staff"
                            onClick={() => handleDeactivate(member._id)}
                            className="rounded-md border p-2 text-destructive hover:bg-destructive/10"
                          >
                            <UserX size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}
