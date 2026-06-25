import type { Metadata } from "next";
import { TransactionsTable } from "@/components/transactions/TransactionsTable";

export const metadata: Metadata = {
  title: "Transactions · FinDash",
};

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-semibold tracking-tight text-content">
          Transactions
        </h2>
        <p className="text-sm text-content-muted">
          Server-side paginated, sortable and filterable. Data is fetched from
          the{" "}
          <code className="rounded bg-bg-subtle px-1.5 py-0.5 font-mono text-xs text-content-muted">
            /api/transactions
          </code>{" "}
          route handler — click a column header to sort.
        </p>
      </div>
      <TransactionsTable />
    </div>
  );
}
