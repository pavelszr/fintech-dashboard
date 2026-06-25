import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCustomerDetail } from "@/lib/queries";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { KpiCard } from "@/components/ui/KpiCard";
import {
  WalletIcon,
  ActivityIcon,
  RevenueIcon,
  BankIcon,
  ChevronLeftIcon,
  TransactionsIcon,
} from "@/components/icons";
import {
  formatCompactUsd,
  formatCurrency,
  formatDate,
  formatNumber,
  formatPct,
  formatUsd,
  initials,
} from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const customer = await getCustomerDetail(id);
  return {
    title: customer ? `${customer.name} · FinDash` : "Customer · FinDash",
  };
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomerDetail(id);
  if (!customer) notFound();

  return (
    <div className="space-y-6">
      <Link
        href="/customers"
        className="inline-flex items-center gap-1.5 text-sm text-content-muted transition-colors hover:text-content"
      >
        <ChevronLeftIcon className="h-4 w-4" />
        Back to customers
      </Link>

      {/* Header card */}
      <div className="card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-500/10 text-lg font-semibold text-brand-600 dark:text-brand-400">
            {initials(customer.name)}
          </span>
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-content">
              {customer.name}
            </h2>
            <p className="text-sm text-content-muted">{customer.email}</p>
            <p className="text-xs text-content-subtle">
              {customer.city}, {customer.country} · joined{" "}
              {formatDate(customer.createdAt)}
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{customer.segment}</Badge>
          <Badge>{customer.status}</Badge>
          <span className="badge bg-bg-subtle text-content-muted ring-border-strong">
            Risk score {customer.riskScore}
          </span>
        </div>
      </div>

      {/* Customer KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Total Balance"
          value={formatCompactUsd(customer.kpi.totalBalanceUsd)}
          caption="across all accounts (USD)"
          icon={<WalletIcon className="h-5 w-5" />}
          accent="brand"
        />
        <KpiCard
          label="Lifetime Volume"
          value={formatCompactUsd(customer.kpi.lifetimeVolumeUsd)}
          caption="completed transactions"
          icon={<RevenueIcon className="h-5 w-5" />}
          accent="teal"
        />
        <KpiCard
          label="Transactions"
          value={formatNumber(customer.kpi.transactionCount)}
          caption="all time"
          icon={<ActivityIcon className="h-5 w-5" />}
          accent="violet"
        />
        <KpiCard
          label="Active Loans"
          value={formatCompactUsd(customer.kpi.activeLoansBalanceUsd)}
          caption="outstanding balance"
          icon={<BankIcon className="h-5 w-5" />}
          accent="emerald"
        />
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        {/* Accounts + Loans */}
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-5">
            <h3 className="mb-3 text-sm font-semibold text-content">Accounts</h3>
            {customer.accounts.length === 0 ? (
              <p className="text-sm text-content-subtle">No accounts on file.</p>
            ) : (
              <ul className="space-y-2">
                {customer.accounts.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between rounded-xl border border-border bg-bg-subtle/40 px-3 py-2.5"
                  >
                    <div>
                      <div className="text-sm font-medium text-content">
                        {a.type.charAt(0) + a.type.slice(1).toLowerCase()}
                      </div>
                      <div className="text-xs text-content-subtle">
                        {a.currency} · opened {formatDate(a.openedAt)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-semibold tabular-nums text-content">
                        {formatCurrency(a.balance, a.currency)}
                      </div>
                      <Badge>{a.status}</Badge>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="card p-5">
            <h3 className="mb-3 text-sm font-semibold text-content">Loans</h3>
            {customer.loans.length === 0 ? (
              <p className="text-sm text-content-subtle">No loans on file.</p>
            ) : (
              <ul className="space-y-2">
                {customer.loans.map((l) => (
                  <li
                    key={l.id}
                    className="rounded-xl border border-border bg-bg-subtle/40 px-3 py-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-content">
                        {l.type.charAt(0) + l.type.slice(1).toLowerCase()}
                      </span>
                      <Badge>{l.status}</Badge>
                    </div>
                    <div className="mt-1 flex items-center justify-between text-xs text-content-subtle">
                      <span>
                        {formatUsd(l.balance)} of {formatUsd(l.principal)} ·{" "}
                        {formatPct(l.interestRate)} APR
                      </span>
                      <span>{formatUsd(l.monthlyPayment, true)}/mo</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recent transactions */}
        <div className="card overflow-hidden lg:col-span-3">
          <div className="border-b border-border px-5 py-4">
            <h3 className="text-sm font-semibold text-content">
              Recent transactions
            </h3>
            <p className="mt-0.5 text-xs text-content-subtle">
              Last {customer.recentTransactions.length} transactions
            </p>
          </div>
          {customer.recentTransactions.length === 0 ? (
            <EmptyState
              title="No transactions yet"
              description="This customer has not transacted."
              icon={<TransactionsIcon className="h-5 w-5" />}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-bg-subtle text-left text-xs uppercase tracking-wide text-content-subtle">
                  <tr>
                    <th className="px-5 py-2.5 font-medium">Date</th>
                    <th className="px-5 py-2.5 font-medium">Merchant</th>
                    <th className="px-5 py-2.5 font-medium">Category</th>
                    <th className="px-5 py-2.5 text-right font-medium">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {customer.recentTransactions.map((t) => (
                    <tr key={t.id} className="hover:bg-bg-subtle/50">
                      <td className="whitespace-nowrap px-5 py-2.5 text-content-muted">
                        {formatDate(t.createdAt)}
                      </td>
                      <td className="px-5 py-2.5 text-content">{t.merchant}</td>
                      <td className="px-5 py-2.5 text-content-subtle">
                        {t.category.charAt(0) + t.category.slice(1).toLowerCase()}
                      </td>
                      <td
                        className={`whitespace-nowrap px-5 py-2.5 text-right font-medium tabular-nums ${
                          t.amountUsd >= 0
                            ? "text-accent-emerald"
                            : "text-content"
                        }`}
                      >
                        {formatCurrency(t.amount, t.currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
