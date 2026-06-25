import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCustomers } from "@/lib/queries";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { CustomerFilters } from "@/components/customers/CustomerFilters";
import { PaginationLinks } from "@/components/ui/PaginationLinks";
import { CustomersIcon } from "@/components/icons";
import { formatCompactUsd, formatDate, initials } from "@/lib/format";

export const metadata: Metadata = {
  title: "Customers · FinDash",
};

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

function riskTone(score: number): "green" | "amber" | "red" {
  if (score >= 720) return "green";
  if (score >= 580) return "amber";
  return "red";
}

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const search = sp.search?.trim() || undefined;
  const segment = sp.segment?.trim() || undefined;

  const { rows, total, totalPages } = await getCustomers({
    search,
    segment,
    page,
    pageSize: PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-tight text-content">
          Customers
        </h2>
        <p className="text-sm text-content-muted">
          {total} customers. This list is a server component querying Prisma
          directly; the detail page does the same — no API round-trip.
        </p>
      </div>

      <Suspense fallback={<div className="card h-[72px] animate-pulse" />}>
        <CustomerFilters />
      </Suspense>

      <div className="card overflow-hidden">
        {rows.length === 0 ? (
          <EmptyState
            title="No customers found"
            description="No customers match the current search or segment filter."
            icon={<CustomersIcon className="h-5 w-5" />}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-bg-subtle text-left text-xs uppercase tracking-wide text-content-subtle">
                <tr>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Location</th>
                  <th className="px-4 py-3 font-medium">Segment</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-center font-medium">Risk</th>
                  <th className="px-4 py-3 text-right font-medium">Accounts</th>
                  <th className="px-4 py-3 text-right font-medium">Balance</th>
                  <th className="px-4 py-3 text-right font-medium">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((c) => (
                  <tr key={c.id} className="group hover:bg-bg-subtle/50">
                    <td className="px-4 py-3">
                      <Link
                        href={`/customers/${c.id}`}
                        className="flex items-center gap-3"
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-500/10 text-xs font-semibold text-brand-600 dark:text-brand-400">
                          {initials(c.name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block font-medium text-content group-hover:text-brand-600">
                            {c.name}
                          </span>
                          <span className="block truncate text-xs text-content-subtle">
                            {c.email}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-content-muted">
                      {c.city}, {c.country}
                    </td>
                    <td className="px-4 py-3">
                      <Badge>{c.segment}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge>{c.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <Badge tone={riskTone(c.riskScore)}>
                        {String(c.riskScore)}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right text-content-muted">
                      {c.accountCount}
                    </td>
                    <td className="px-4 py-3 text-right font-medium text-content tabular-nums">
                      {formatCompactUsd(c.totalBalanceUsd)}
                    </td>
                    <td className="px-4 py-3 text-right text-content-muted">
                      {formatDate(c.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {rows.length > 0 && (
          <PaginationLinks
            basePath="/customers"
            page={page}
            totalPages={totalPages}
            searchParams={sp}
          />
        )}
      </div>
    </div>
  );
}
