"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { DashboardIcon, TransactionsIcon, CustomersIcon } from "@/components/icons";

const MOBILE_NAV = [
  { href: "/", label: "Home", icon: DashboardIcon, exact: true },
  { href: "/transactions", label: "Transactions", icon: TransactionsIcon },
  { href: "/customers", label: "Customers", icon: CustomersIcon },
];

function titleFor(pathname: string): string {
  if (pathname === "/") return "Dashboard";
  if (pathname.startsWith("/transactions")) return "Transactions";
  if (pathname.startsWith("/customers")) return "Customers";
  return "FinDash";
}

export function Topbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-bg/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <span className="md:hidden font-semibold tracking-tight">FinDash</span>
          <h1 className="hidden text-sm font-semibold text-content-muted md:block">
            {titleFor(pathname)}
          </h1>
        </div>

        {/* mobile inline nav */}
        <nav className="flex items-center gap-1 md:hidden">
          {MOBILE_NAV.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                className={`flex h-9 w-9 items-center justify-center rounded-lg ${
                  active
                    ? "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400"
                    : "text-content-muted"
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-border bg-bg-elevated px-2.5 py-1 text-[11px] font-medium text-content-muted sm:inline-block">
            Demo · synthetic data
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
