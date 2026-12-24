
"use client";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from "recharts";

import type { CustomerAgeDistribution } from "@/services/dashboardService";

interface CustomerAgeDistributionChartProps {
    data: CustomerAgeDistribution[];
}

export default function CustomerAgeDistributionChart({
    data,
}: CustomerAgeDistributionChartProps) {
    return (
        <div className="rounded-xl border bg-card p-5">
            <div className="mb-5">
                <h2 className="text-lg font-semibold">
                    Customer Age Distribution
                </h2>
                <p className="text-sm text-muted-foreground">
                    Number of customers by age group
                </p>
            </div>

            {data.length === 0 ? (
                <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
                    No age distribution data available.
                </div>
            ) : (
                <div className="h-[280px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="ageGroup"
                                tick={{ fontSize: 11 }}
                                interval={0}
                            />

                            <YAxis
                                allowDecimals={false}
                                tick={{ fontSize: 12 }}
                            />

                            <Tooltip
                                formatter={(value) => [
                                    `${value} customers`,
                                    "Customers",
                                ]}
                            />

                            <Bar
                                dataKey="customers"
                                fill="#6366f1"
                                radius={[5, 5, 0, 0]}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </div>
    );
}
