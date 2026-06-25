import { getDashboardData } from "@/lib/queries";
import { KpiCard } from "@/components/ui/KpiCard";
import { ChartCard } from "@/components/ui/ChartCard";
import { RevenueAreaChart } from "@/components/charts/RevenueAreaChart";
import { CategoryBarChart } from "@/components/charts/CategoryBarChart";
import { CustomerGrowthChart } from "@/components/charts/CustomerGrowthChart";
import { SplitDonutChart } from "@/components/charts/SplitDonutChart";
import {
  RevenueIcon,
  CustomersIcon,
  ActivityIcon,
  WalletIcon,
  BankIcon,
} from "@/components/icons";
import { formatCompactUsd, formatNumber, formatUsd } from "@/lib/format";

// Always render fresh from the DB (no static caching of demo data).
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const data = await getDashboardData();
  const { kpi } = data;

  return (
    <div className="space-y-6">
      {/* Page intro */}
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-tight text-content">
          Portfolio overview
        </h2>
        <p className="text-sm text-content-muted">
          Aggregated analytics across customers, accounts, transactions and the
          loan book. Last 18 months · all figures normalized to USD.
        </p>
      </div>

      {/* KPI row */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard
          label="Total Revenue"
          value={formatCompactUsd(kpi.totalRevenueUsd)}
          caption="fee + take-rate, 18 mo"
          icon={<RevenueIcon className="h-5 w-5" />}
          deltaPct={kpi.revenueDeltaPct}
          accent="brand"
        />
        <KpiCard
          label="Active Customers"
          value={formatNumber(kpi.activeCustomers)}
          caption="status = active"
          icon={<CustomersIcon className="h-5 w-5" />}
          deltaPct={kpi.customersDeltaPct}
          accent="teal"
        />
        <KpiCard
          label="Transactions (30d)"
          value={formatNumber(kpi.transactions30d)}
          caption="completed only"
          icon={<ActivityIcon className="h-5 w-5" />}
          deltaPct={kpi.transactions30dDeltaPct}
          accent="violet"
        />
        <KpiCard
          label="Avg Transaction"
          value={formatUsd(kpi.avgTransactionValueUsd, true)}
          caption="mean abs. value"
          icon={<WalletIcon className="h-5 w-5" />}
          accent="amber"
        />
        <KpiCard
          label="Loan Portfolio"
          value={formatCompactUsd(kpi.loanPortfolioBalanceUsd)}
          caption="outstanding balance"
          icon={<BankIcon className="h-5 w-5" />}
          accent="emerald"
        />
      </section>

      {/* Charts grid */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Revenue over time"
          subtitle="Monthly fee + take-rate income (USD)"
          className="lg:col-span-2"
        >
          <RevenueAreaChart data={data.revenueSeries} />
        </ChartCard>

        <ChartCard
          title="Transaction channels"
          subtitle="Share of completed transactions"
        >
          <SplitDonutChart data={data.channelSplit} />
        </ChartCard>

        <ChartCard
          title="Spend by category"
          subtitle="Total transaction volume (USD)"
        >
          <CategoryBarChart data={data.byCategory} />
        </ChartCard>

        <ChartCard
          title="Customer growth"
          subtitle="New + cumulative customers per month"
          className="lg:col-span-2"
        >
          <CustomerGrowthChart data={data.customerGrowth} />
        </ChartCard>
      </section>

      {/* Secondary split */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <ChartCard
          title="Open accounts by type"
          subtitle="Distribution of active account products"
        >
          <SplitDonutChart data={data.accountTypeSplit} />
        </ChartCard>

        <div className="card lg:col-span-2 p-5">
          <h3 className="text-sm font-semibold tracking-tight text-content">
            Top categories by volume
          </h3>
          <p className="mt-0.5 text-xs text-content-subtle">
            Same data feeding the chart — proving the table and viz reconcile.
          </p>
          <div className="mt-4 overflow-hidden rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-bg-subtle text-left text-xs uppercase tracking-wide text-content-subtle">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Category</th>
                  <th className="px-4 py-2.5 text-right font-medium">Volume</th>
                  <th className="px-4 py-2.5 text-right font-medium">Txns</th>
                  <th className="px-4 py-2.5 text-right font-medium">Avg</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.byCategory.slice(0, 6).map((c) => (
                  <tr key={c.category} className="hover:bg-bg-subtle/50">
                    <td className="px-4 py-2.5 font-medium text-content">
                      {c.category.charAt(0) + c.category.slice(1).toLowerCase()}
                    </td>
                    <td className="px-4 py-2.5 text-right text-content-muted">
                      {formatCompactUsd(c.volumeUsd)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-content-muted">
                      {formatNumber(c.count)}
                    </td>
                    <td className="px-4 py-2.5 text-right text-content-muted">
                      {formatUsd(c.volumeUsd / Math.max(1, c.count), true)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
