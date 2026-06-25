"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type {
  SortDir,
  TransactionRow,
  TransactionSortField,
  TransactionsResponse,
} from "@/lib/types";
import {
  formatCurrency,
  formatDate,
  formatUsd,
} from "@/lib/format";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  ArrowUpDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
  TransactionsIcon,
} from "@/components/icons";

type Facets = { categories: string[]; channels: string[] };

const PAGE_SIZE = 15;

type Column = {
  key: TransactionSortField | "channel" | "status";
  label: string;
  sortable: boolean;
  align?: "right";
};

const COLUMNS: Column[] = [
  { key: "createdAt", label: "Date", sortable: true },
  { key: "customerName", label: "Customer", sortable: true },
  { key: "merchant", label: "Merchant", sortable: true },
  { key: "category", label: "Category", sortable: true },
  { key: "channel", label: "Channel", sortable: false },
  { key: "status", label: "Status", sortable: false },
  { key: "amountUsd", label: "Amount", sortable: true, align: "right" },
];

function useDebounced<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function TransactionsTable() {
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<TransactionSortField>("createdAt");
  const [dir, setDir] = useState<SortDir>("desc");
  const [category, setCategory] = useState("");
  const [channel, setChannel] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const search = useDebounced(searchInput);

  const [data, setData] = useState<TransactionsResponse | null>(null);
  const [facets, setFacets] = useState<Facets>({ categories: [], channels: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load filter facets once.
  useEffect(() => {
    fetch("/api/transactions/facets")
      .then((r) => r.json())
      .then((f: Facets) => setFacets(f))
      .catch(() => {
        /* non-fatal */
      });
  }, []);

  // Reset to page 1 whenever a filter/sort changes.
  useEffect(() => {
    setPage(1);
  }, [sort, dir, category, channel, from, to, search]);

  const queryString = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("pageSize", String(PAGE_SIZE));
    p.set("sort", sort);
    p.set("dir", dir);
    if (category) p.set("category", category);
    if (channel) p.set("channel", channel);
    if (from) p.set("from", from);
    if (to) p.set("to", to);
    if (search) p.set("search", search);
    return p.toString();
  }, [page, sort, dir, category, channel, from, to, search]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetch(`/api/transactions?${queryString}`)
      .then(async (r) => {
        if (!r.ok) throw new Error(`Request failed (${r.status})`);
        return (await r.json()) as TransactionsResponse;
      })
      .then((res) => {
        if (!cancelled) setData(res);
      })
      .catch((e: unknown) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Something went wrong");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [queryString]);

  const toggleSort = useCallback(
    (field: TransactionSortField) => {
      if (sort === field) {
        setDir((d) => (d === "asc" ? "desc" : "asc"));
      } else {
        setSort(field);
        setDir(field === "createdAt" || field === "amountUsd" ? "desc" : "asc");
      }
    },
    [sort]
  );

  const hasFilters = Boolean(
    category || channel || from || to || searchInput
  );

  function clearFilters() {
    setCategory("");
    setChannel("");
    setFrom("");
    setTo("");
    setSearchInput("");
  }

  const rows: TransactionRow[] = data?.rows ?? [];
  const total = data?.total ?? 0;
  const totalPages = data?.totalPages ?? 1;
  const showingFrom = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const showingTo = Math.min(page * PAGE_SIZE, total);

  return (
    <div className="space-y-4">
      {/* Filter bar */}
      <div className="card p-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-12">
          <div className="relative lg:col-span-4">
            <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-subtle" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search merchant or customer…"
              className="input pl-9"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input lg:col-span-2"
            aria-label="Filter by category"
          >
            <option value="">All categories</option>
            {facets.categories.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0) + c.slice(1).toLowerCase()}
              </option>
            ))}
          </select>

          <select
            value={channel}
            onChange={(e) => setChannel(e.target.value)}
            className="input lg:col-span-2"
            aria-label="Filter by channel"
          >
            <option value="">All channels</option>
            {facets.channels.map((c) => (
              <option key={c} value={c}>
                {c.charAt(0) + c.slice(1).toLowerCase()}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="input lg:col-span-2"
            aria-label="From date"
          />
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="input lg:col-span-2"
            aria-label="To date"
          />
        </div>

        {hasFilters && (
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-content-subtle">
              Filters applied
            </span>
            <button onClick={clearFilters} className="btn-ghost px-2.5 py-1 text-xs">
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm text-content-muted">
            {loading && !data ? (
              <span className="skeleton inline-block h-4 w-40 rounded" />
            ) : (
              <>
                Showing{" "}
                <span className="font-medium text-content">
                  {showingFrom}–{showingTo}
                </span>{" "}
                of <span className="font-medium text-content">{total}</span>{" "}
                transactions
              </>
            )}
          </p>
          {loading && data && (
            <span className="text-xs text-content-subtle">Updating…</span>
          )}
        </div>

        {error ? (
          <EmptyState
            title="Couldn’t load transactions"
            description={error}
            icon={<TransactionsIcon className="h-5 w-5" />}
            action={
              <button
                onClick={() => setPage((p) => p)}
                className="btn-primary"
              >
                Retry
              </button>
            }
          />
        ) : rows.length === 0 && !loading ? (
          <EmptyState
            title="No transactions match your filters"
            description="Try widening the date range or clearing a filter."
            icon={<TransactionsIcon className="h-5 w-5" />}
            action={
              hasFilters ? (
                <button onClick={clearFilters} className="btn-ghost">
                  Clear filters
                </button>
              ) : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-bg-subtle text-left text-xs uppercase tracking-wide text-content-subtle">
                <tr>
                  {COLUMNS.map((col) => {
                    const active = sort === col.key;
                    return (
                      <th
                        key={col.key}
                        className={`px-4 py-3 font-medium ${
                          col.align === "right" ? "text-right" : ""
                        }`}
                      >
                        {col.sortable ? (
                          <button
                            onClick={() =>
                              toggleSort(col.key as TransactionSortField)
                            }
                            className={`inline-flex items-center gap-1 transition-colors hover:text-content ${
                              active ? "text-content" : ""
                            } ${col.align === "right" ? "flex-row-reverse" : ""}`}
                          >
                            {col.label}
                            <ArrowUpDownIcon
                              className={`h-3.5 w-3.5 ${
                                active ? "opacity-100" : "opacity-40"
                              }`}
                            />
                          </button>
                        ) : (
                          col.label
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody
                className={`divide-y divide-border transition-opacity ${
                  loading ? "opacity-60" : "opacity-100"
                }`}
              >
                {rows.map((t) => (
                  <tr key={t.id} className="hover:bg-bg-subtle/50">
                    <td className="whitespace-nowrap px-4 py-3 text-content-muted">
                      {formatDate(t.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/customers/${t.customerId}`}
                        className="font-medium text-content hover:text-brand-600 hover:underline"
                      >
                        {t.customerName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-content-muted">{t.merchant}</td>
                    <td className="px-4 py-3">
                      <span className="text-content-muted">
                        {t.category.charAt(0) + t.category.slice(1).toLowerCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-content-subtle">
                      {t.channel}
                    </td>
                    <td className="px-4 py-3">
                      <Badge>{t.status}</Badge>
                    </td>
                    <td
                      className={`whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums ${
                        t.amountUsd >= 0
                          ? "text-accent-emerald"
                          : "text-content"
                      }`}
                    >
                      <div>{formatCurrency(t.amount, t.currency)}</div>
                      {t.currency !== "USD" && (
                        <div className="text-[11px] font-normal text-content-subtle">
                          {formatUsd(t.amountUsd, true)}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {rows.length > 0 && (
          <div className="flex items-center justify-between border-t border-border px-4 py-3">
            <span className="text-xs text-content-subtle">
              Page {page} of {totalPages}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || loading}
                className="btn-ghost px-2.5 py-1.5"
                aria-label="Previous page"
              >
                <ChevronLeftIcon className="h-4 w-4" />
              </button>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || loading}
                className="btn-ghost px-2.5 py-1.5"
                aria-label="Next page"
              >
                <ChevronRightIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
