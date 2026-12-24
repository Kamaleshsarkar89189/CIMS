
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

import type { CustomerGrowth } from "@/services/dashboardService";

interface CustomerGrowthChartProps {
    data: CustomerGrowth[];
}

export default function CustomerGrowthChart({
    data,
}: CustomerGrowthChartProps) {
    return (
        <section className="rounded-xl border bg-background p-5 shadow-sm">
            <div className="mb-6">
                <h2 className="text-lg font-semibold">
                    Customer Growth
                </h2>

                <p className="text-sm text-muted-foreground">
                    Monthly customer registrations over the last 12 months
                </p>
            </div>

            {data.length === 0 ? (
                <div className="flex h-[300px] items-center justify-center">
                    <p className="text-sm text-muted-foreground">
                        No customer growth data available.
                    </p>
                </div>
            ) : (
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            data={data}
                            margin={{
                                top: 10,
                                right: 10,
                                left: -15,
                                bottom: 5,
                            }}
                        >
                            <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                            />

                            <XAxis
                                dataKey="month"
                                tick={{ fontSize: 12 }}
                                tickLine={false}
                                axisLine={false}
                            />

                            <YAxis
                                allowDecimals={false}
                                tick={{ fontSize: 12 }}
                                tickLine={false}
                                axisLine={false}
                            />

                            <Tooltip
                                cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                                formatter={(value) => [
                                    value,
                                    "Customers",
                                ]}
                            />

                            <Bar
                                dataKey="customers"
                                name="Customers"
                                fill="var(--primary)"
                                radius={[5, 5, 0, 0]}
                                maxBarSize={45}
                            />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            )}
        </section>
    );
}
