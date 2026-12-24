
"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, AlertCircle, UserPlus } from "lucide-react";
import StatsCards from "@/components/dashboard/StatsCards";
import RecentCustomers from "@/components/dashboard/RecentCustomers";
import {
  getDashboardStats,
  getRecentCustomers,
  type DashboardStats,
  type RecentCustomer,
} from "@/services/dashboardService";
import GenderDistribution from "@/components/dashboard/GenderDistribution";
import CustomerGrowthChart from "@/components/dashboard/CustomerGrowthChart";
import {
  getCustomerGrowth,
  type CustomerGrowth,
} from "@/services/dashboardService";
import {
  getCustomerAgeDistribution,
  type CustomerAgeDistribution,
} from "@/services/dashboardService";
import CustomerAgeDistributionChart from "@/components/dashboard/CustomerAgeDistributionChart";
import Link from "next/link";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [recentCustomers, setRecentCustomers] = useState<RecentCustomer[]>([]);
  const [customerGrowth, setCustomerGrowth] = useState<CustomerGrowth[]>([]);
  const [customerAgeDistribution, setCustomerAgeDistribution] =
    useState<CustomerAgeDistribution[]>([]);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [
        dashboardStats,
        customers,
        growth,
        ageDistributionData,
      ] = await Promise.all([
        getDashboardStats(),
        getRecentCustomers(),
        getCustomerGrowth(),
        getCustomerAgeDistribution(),
      ]);

      setStats(dashboardStats);
      setRecentCustomers(customers);
      setCustomerGrowth(growth);
      setCustomerAgeDistribution(ageDistributionData);
    } catch (error) {
      console.error("Dashboard data error:", error);
      setError("Unable to load dashboard data. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return (
    <div className="space-y-6">

      {/* Dashboard Heading */}
      {/* Dashboard Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Dashboard
          </h1>

          <p className="text-sm text-muted-foreground">
            Overview of your customer management system.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Add Customer Button */}
          <Link
            href="/customers/add"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
          >
            <UserPlus size={16} />
            Add Customer
          </Link>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={fetchStats}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="rounded-xl border bg-background p-8 text-center">
          <RefreshCw
            size={24}
            className="mx-auto animate-spin text-primary"
          />

          <p className="mt-3 text-sm text-muted-foreground">
            Loading dashboard statistics...
          </p>
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-background p-5">
          <AlertCircle className="shrink-0 text-destructive" size={20} />

          <p className="flex-1 text-sm text-destructive">
            {error}
          </p>

          <button
            type="button"
            onClick={fetchStats}
            className="text-sm font-medium underline"
          >
            Retry
          </button>
        </div>
      )}

      {/* Statistics Cards */}
      {!loading && stats && (
        <div className="space-y-6">
          <StatsCards stats={stats} />

          <div className="grid gap-6 lg:grid-cols-2">
            <GenderDistribution stats={stats} />
            <CustomerGrowthChart data={customerGrowth} />
            <CustomerAgeDistributionChart
              data={customerAgeDistribution}
            />
            <RecentCustomers customers={recentCustomers} />
          </div>
        </div>
      )}

    </div>
  );
}
