
"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, History, ChevronLeft, ChevronRight } from "lucide-react";
import {
  getAuditLogs,
  type AuditLog,
  type AuditLogPagination,
} from "@/services/auditLogService";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [pagination, setPagination] =
    useState<AuditLogPagination | null>(null);

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAuditLogs({
        page,
        limit: 20,
      });

      setLogs(result.logs);
      setPagination(result.pagination);
    } catch (err) {
      console.error("Audit logs error:", err);
      setError("Unable to load audit logs. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const getActionColor = (action: string) => {
    if (action.includes("CREATED")) {
      return "bg-green-100 text-green-700";
    }

    if (action.includes("UPDATED")) {
      return "bg-blue-100 text-blue-700";
    }

    if (action.includes("DELETED") || action.includes("DEACTIVATED")) {
      return "bg-red-100 text-red-700";
    }

    return "bg-gray-100 text-gray-700";
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <History className="h-6 w-6" />
            <h1 className="text-2xl font-bold">Audit Logs</h1>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Monitor actions performed by administrators and staff.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm hover:bg-muted disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Total logs */}
      <div className="rounded-xl border bg-card p-5">
        <p className="text-sm text-muted-foreground">Total Recorded Actions</p>
        <p className="mt-2 text-3xl font-bold">
          {pagination?.totalLogs ?? 0}
        </p>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          {error}
          <button
            onClick={fetchLogs}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Audit logs table */}
      <div className="overflow-hidden rounded-xl border bg-card">
        <div className="border-b p-4">
          <h2 className="font-semibold">Activity History</h2>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            Loading audit logs...
          </div>
        ) : logs.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            No audit logs found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-5 py-4 font-medium">Action</th>
                  <th className="px-5 py-4 font-medium">Performed By</th>
                  <th className="px-5 py-4 font-medium">Description</th>
                  <th className="px-5 py-4 font-medium">Date & Time</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {logs.map((log) => (
                  <tr key={log._id} className="hover:bg-muted/30">
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-medium ${getActionColor(
                          log.action
                        )}`}
                      >
                        {log.action.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium">
                        {log.user?.name ?? "Unknown User"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {log.user?.email ?? "User unavailable"}
                      </p>
                    </td>

                    <td className="max-w-sm px-5 py-4">
                      {log.description}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                      {formatDate(log.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination && pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t p-4">
            <p className="text-sm text-muted-foreground">
              Page {pagination.currentPage} of {pagination.totalPages}
            </p>

            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="rounded-md border p-2 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((prev) => prev + 1)}
                className="rounded-md border p-2 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
