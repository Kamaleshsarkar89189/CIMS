
"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  UserCog,
  ClipboardList,
  LogOut,
  Menu,
  X,
  CalendarDays,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";

const navigation = [
  {
    name: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "staff"],
  },
  {
    name: "Customers",
    href: "/customers",
    icon: Users,
    roles: ["admin", "staff"],
  },
  {
    name: "Follow-ups",
    href: "/follow-ups",
    icon: CalendarDays,
    roles: ["admin"],
  },
  {
    name: "Staff",
    href: "/staff",
    icon: UserCog,
    roles: ["admin"],
  },
  {
    name: "Audit Logs",
    href: "/audit-logs",
    icon: ClipboardList,
    roles: ["admin"],
  },
];

function DashboardLayoutContent({
  children,
}: {
  children: ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Redirect unauthenticated users
  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  // Handle logout
  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Show loading screen while checking authentication
  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted-foreground">
          Checking authentication...
        </p>
      </div>
    );
  }

  // Show navigation based on user role
  const visibleNavigation = navigation.filter((item) =>
    item.roles.includes(user.role)
  );

  return (
    <div className="flex min-h-screen bg-muted/30">
      {/* Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r bg-background md:flex md:flex-col">
        <div className="border-b px-6 py-5">
          <h1 className="text-xl font-bold">CIMS</h1>
          <p className="text-xs text-muted-foreground">
            Customer Management System
          </p>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {visibleNavigation.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-4">
          <p className="truncate text-sm font-medium">{user.name}</p>
          <p className="mb-3 text-xs capitalize text-muted-foreground">
            {user.role}
          </p>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">

        <header className="relative z-20 flex h-16 items-center justify-between border-b bg-background px-4 md:px-6">

          <div className="flex items-center gap-3">

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-md p-2 hover:bg-muted md:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>

            <h2 className="font-semibold">
              Customer Information System
            </h2>

          </div>

          <div className="text-right">
            <p className="text-sm font-medium">{user.name}</p>
            <p className="text-xs capitalize text-muted-foreground">
              {user.role}
            </p>
          </div>

        </header>


        {mobileMenuOpen && (
          <div className="border-b bg-background p-4 shadow-md md:hidden">

            <nav className="space-y-1">
              {visibleNavigation.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 rounded-md px-3 py-3 text-sm transition-colors ${isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                  >
                    <Icon size={18} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="mt-3 border-t pt-3">
              <p className="px-3 text-sm font-medium">{user.name}</p>

              <p className="px-3 text-xs capitalize text-muted-foreground">
                {user.role}
              </p>

              <button
                onClick={handleLogout}
                className="mt-2 flex w-full items-center gap-3 rounded-md px-3 py-3 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>

          </div>
        )}

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Loading application...
          </p>
        </div>
      }
    >
      <DashboardLayoutContent>
        {children}
      </DashboardLayoutContent>
    </Suspense>
  );
}