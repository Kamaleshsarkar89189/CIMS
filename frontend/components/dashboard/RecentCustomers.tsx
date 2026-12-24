
import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import type { RecentCustomer } from "@/services/dashboardService";

interface RecentCustomersProps {
    customers: RecentCustomer[];
}

export default function RecentCustomers({
    customers,
}: RecentCustomersProps) {
    return (
        <section className="rounded-xl border bg-background p-5 shadow-sm">
            <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-semibold">
                        Recent Customers
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        Latest registered customer records
                    </p>
                </div>

                <Link
                    href="/customers"
                    className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                    View all
                    <ArrowRight className="h-4 w-4" />
                </Link>
            </div>

            {customers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                    <Users className="mb-2 h-8 w-8 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                        No customers found.
                    </p>
                </div>
            ) : (
                <div className="divide-y">
                    {customers.map((customer) => (
                        <div
                            key={customer._id}
                            className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
                        >
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium">
                                    {customer.name}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {customer.phone}
                                </p>
                            </div>

                            <time
                                dateTime={customer.createdAt}
                                className="shrink-0 text-xs text-muted-foreground"
                            >
                                {new Date(customer.createdAt).toLocaleDateString(
                                    "en-IN",
                                    {
                                        day: "2-digit",
                                        month: "short",
                                        year: "numeric",
                                    }
                                )}
                            </time>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
