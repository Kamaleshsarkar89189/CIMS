
"use client";

import type { DashboardStats } from "@/services/dashboardService";

interface GenderDistributionProps {
    stats: DashboardStats;
}

export default function GenderDistribution({
    stats,
}: GenderDistributionProps) {
    const genderData = [
        {
            label: "Male",
            value: stats.maleCustomers,
        },
        {
            label: "Female",
            value: stats.femaleCustomers,
        },
        {
            label: "Other",
            value: stats.otherCustomers,
        },
        {
            label: "Prefer not to say",
            value: stats.preferNotToSayCustomers,
        },
        {
            label: "Unspecified",
            value: stats.customersWithoutGender,
        },
    ];

    const total = genderData.reduce(
        (sum, item) => sum + item.value,
        0
    );

    return (
        <div className="rounded-xl border bg-background p-5 shadow-sm">
            <div className="mb-6">
                <h2 className="text-lg font-semibold">
                    Customer Gender Distribution
                </h2>

                <p className="text-sm text-muted-foreground">
                    Overview of customer demographics
                </p>
            </div>

            <div className="mb-6">
                <p className="text-3xl font-bold">
                    {total.toLocaleString()}
                </p>

                <p className="text-xs text-muted-foreground">
                    Customers included in gender statistics
                </p>
            </div>

            <div className="space-y-5">
                {genderData.map((item) => {
                    const percentage =
                        total > 0 ? (item.value / total) * 100 : 0;

                    return (
                        <div key={item.label}>
                            <div className="mb-2 flex items-center justify-between gap-3">
                                <span className="text-sm font-medium">
                                    {item.label}
                                </span>

                                <span className="text-sm text-muted-foreground">
                                    {item.value.toLocaleString()} (
                                    {percentage.toFixed(1)}%)
                                </span>
                            </div>

                            <div className="h-2 overflow-hidden rounded-full bg-muted">
                                <div
                                    className="h-full rounded-full bg-primary transition-all"
                                    style={{ width: `${percentage}%` }}
                                />
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
