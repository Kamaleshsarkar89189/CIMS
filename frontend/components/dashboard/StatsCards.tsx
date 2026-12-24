
"use client";

import {
    Users,
    UserPlus,
    CalendarDays,
    UserCheck,
} from "lucide-react";

import type { DashboardStats } from "@/services/dashboardService";

interface StatsCardsProps {
    stats: DashboardStats;
}

export default function StatsCards({ stats }: StatsCardsProps) {
    const cards = [
        {
            title: "Total Customers",
            value: stats.totalCustomers,
            icon: Users,
            description: "All registered customers",
        },
        {
            title: "Added Today",
            value: stats.customersAddedToday,
            icon: UserPlus,
            description: "New customers today",
        },
        {
            title: "This Month",
            value: stats.customersAddedThisMonth,
            icon: CalendarDays,
            description: "Customers added this month",
        },
        {
            title: "Active Staff",
            value: stats.totalActiveStaff,
            icon: UserCheck,
            description: "Currently active staff",
        },
    ];

    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
                const Icon = card.icon;

                return (
                    <div
                        key={card.title}
                        className="rounded-xl border bg-background p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-medium text-muted-foreground">
                                {card.title}
                            </p>

                            <div className="rounded-lg bg-primary/10 p-2 text-primary">
                                <Icon size={20} />
                            </div>
                        </div>

                        <h3 className="mt-4 text-2xl font-bold tracking-tight">
                            {card.value.toLocaleString()}
                        </h3>

                        <p className="mt-1 text-xs text-muted-foreground">
                            {card.description}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}
