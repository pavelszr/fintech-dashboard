"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  DashboardIcon,
  TransactionsIcon,
  CustomersIcon,
  BankIcon,
  GitHubIcon,
} from "@/components/icons";

const NAV = [
  { href: "/", label: "Dashboard", icon: DashboardIcon, exact: true },
  { href: "/transactions", label: "Transactions", icon: TransactionsIcon },
  { href: "/customers", label: "Customers", icon: CustomersIcon },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-border bg-bg-elevated/60 backdrop-blur md:flex">
      <div className="flex items-center gap-2.5 px-5 py-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-card">
          <BankIcon className="h-5 w-5" />
        </span>
        <div className="leading-tight">
          <div className="text-[15px] font-semibold tracking-tight">FinDash</div>
          <div className="text-[11px] text-content-subtle">Fintech Analytics</div>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 px-3 py-2">
        <div className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-content-subtle">
          Overview
        </div>
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`nav-link ${active ? "nav-link-active" : ""}`}
            >
              <Icon className="h-[18px] w-[18px]" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-3">
        <a
          href="https://github.com/pavelszr"
          target="_blank"
          rel="noreferrer"
          className="nav-link"
        >
          <GitHubIcon className="h-[18px] w-[18px]" />
          GitHub
        </a>
        <p className="px-3 pt-3 text-[11px] leading-relaxed text-content-subtle">
          Demo data is synthetic and deterministic. Shares its domain with the{" "}
          <span className="text-content-muted">analytics-warehouse</span> repo.
        </p>
      </div>
    </aside>
  );
}
