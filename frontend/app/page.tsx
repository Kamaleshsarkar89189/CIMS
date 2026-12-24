
import Link from "next/link";
import {
  Users,
  ShieldCheck,
  LayoutDashboard,
  Search,
  ArrowRight,
  UserRound,
  ClipboardList,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Customer Management",
    description:
      "Manage customer information, contact details, and records in one place.",
  },
  {
    icon: Search,
    title: "Quick Search",
    description:
      "Find customer records quickly using their phone numbers and other details.",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard & Analytics",
    description:
      "Monitor customer statistics and understand your customer data.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Access",
    description:
      "Role-based access control keeps administrative and staff operations secure.",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* Navbar */}
      <header className="border-b">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2">
            <div className="rounded-lg bg-primary p-2 text-primary-foreground">
              <Users size={22} />
            </div>
            <span className="text-lg font-bold">
              Customer Management
            </span>
          </Link>

          <Link
            href="/login"
            className="flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            Login
            <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-24 md:grid-cols-2 md:py-32">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm text-muted-foreground">
            <ShieldCheck size={16} className="text-primary" />
            Secure Customer Information System
          </div>

          <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
            Manage Your Customers
            <span className="text-primary"> Smarter.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground md:text-lg">
            A centralized platform to manage customer records,
            track activities, and access important information
            efficiently.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href="/login"
              className="flex items-center gap-2 rounded-lg bg-primary px-6 py-3 font-medium text-primary-foreground transition hover:opacity-90"
            >
              Get Started
              <ArrowRight size={18} />
            </Link>

            <a
              href="#features"
              className="rounded-lg border px-6 py-3 font-medium transition hover:bg-muted"
            >
              Explore Features
            </a>
          </div>
        </div>

        {/* Dashboard illustration */}
        <div className="rounded-2xl border bg-card p-6 shadow-xl">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">
                Overview
              </p>
              <h2 className="mt-1 text-xl font-bold">
                Customer Dashboard
              </h2>
            </div>
            <div className="rounded-lg bg-primary/10 p-3 text-primary">
              <LayoutDashboard size={24} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl border p-4">
              <Users className="mb-3 text-primary" size={22} />
              <p className="text-sm text-muted-foreground">
                Customers
              </p>
              <p className="mt-1 text-2xl font-bold">Manage</p>
            </div>

            <div className="rounded-xl border p-4">
              <UserRound className="mb-3 text-primary" size={22} />
              <p className="text-sm text-muted-foreground">
                Staff
              </p>
              <p className="mt-1 text-2xl font-bold">Manage</p>
            </div>

            <div className="rounded-xl border p-4">
              <Search className="mb-3 text-primary" size={22} />
              <p className="text-sm text-muted-foreground">
                Search
              </p>
              <p className="mt-1 text-2xl font-bold">Quick</p>
            </div>

            <div className="rounded-xl border p-4">
              <ClipboardList className="mb-3 text-primary" size={22} />
              <p className="text-sm text-muted-foreground">
                Activities
              </p>
              <p className="mt-1 text-2xl font-bold">Track</p>
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-primary/5 p-4">
            <p className="text-sm font-medium">
              Everything in one place
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Organized customer records and secure access for
              your team.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-t bg-muted/30">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="text-3xl font-bold">
              Everything You Need
            </h2>
            <p className="mt-4 text-muted-foreground">
              Powerful tools to simplify customer information
              management and everyday operations.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-xl border bg-card p-6 transition hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="mb-5 inline-flex rounded-lg bg-primary/10 p-3 text-primary">
                    <Icon size={24} />
                  </div>

                  <h3 className="font-semibold">
                    {feature.title}
                  </h3>

                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Login CTA */}
      <section className="mx-auto max-w-5xl px-6 py-20 text-center">
        <h2 className="text-3xl font-bold">
          Ready to Get Started?
        </h2>

        <p className="mt-4 text-muted-foreground">
          Sign in with your authorized Admin or Staff account
          to access the system.
        </p>

        <Link
          href="/login"
          className="mt-8 inline-flex items-center gap-2 rounded-lg bg-primary px-7 py-3 font-medium text-primary-foreground transition hover:opacity-90"
        >
          Login to Your Account
          <ArrowRight size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-sm text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} Customer Management System.</p>
          <p>Secure. Simple. Organized.</p>
        </div>
      </footer>
    </main>
  );
}
