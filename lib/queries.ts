import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import type {
  CategoryDatum,
  CustomerDetail,
  CustomerGrowthPoint,
  CustomerListItem,
  DashboardData,
  Kpi,
  Paginated,
  SplitDatum,
  TimeseriesPoint,
  TransactionRow,
  TransactionsQuery,
} from "@/lib/types";

// Reference "now" — pinned to the seed's anchor so the demo always shows a full,
// populated 30-day window regardless of the real wall-clock date.
export const NOW = new Date("2025-06-30T00:00:00.000Z");

function monthKey(d: Date): string {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function lastNMonthKeys(n: number, end: Date): string[] {
  const keys: string[] = [];
  const cursor = new Date(Date.UTC(end.getUTCFullYear(), end.getUTCMonth(), 1));
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(cursor);
    d.setUTCMonth(d.getUTCMonth() - i);
    keys.push(monthKey(d));
  }
  return keys;
}

/**
 * "Revenue" for this fintech demo = the bank's fee + interest income proxy.
 * We approximate it as FEES transaction volume + a small bps on total processed
 * card/transfer volume. It is intentionally derived from real seeded rows so the
 * charts and KPIs always reconcile against the table data.
 */
function revenueFromVolume(feeUsd: number, processedUsd: number): number {
  return feeUsd + processedUsd * 0.012; // 1.2% take-rate proxy
}

// ---------------------------------------------------------------------------
// Dashboard aggregate — one call assembles everything the home page needs.
// ---------------------------------------------------------------------------
export async function getDashboardData(): Promise<DashboardData> {
  const windowStart = new Date(NOW);
  windowStart.setUTCMonth(windowStart.getUTCMonth() - 18);

  const last30Start = new Date(NOW);
  last30Start.setUTCDate(last30Start.getUTCDate() - 30);
  const prev30Start = new Date(NOW);
  prev30Start.setUTCDate(prev30Start.getUTCDate() - 60);

  const [
    completedTx,
    activeCustomers,
    activeCustomersPrev,
    tx30,
    txPrev30,
    loanAgg,
    accounts,
    customers,
  ] = await Promise.all([
    // All completed transactions in window (for series + category + revenue)
    prisma.transaction.findMany({
      where: { status: "COMPLETED", createdAt: { gte: windowStart, lte: NOW } },
      select: {
        amountUsd: true,
        category: true,
        channel: true,
        createdAt: true,
      },
    }),
    prisma.customer.count({ where: { status: "ACTIVE" } }),
    // active customers onboarded as of 30 days ago (delta proxy)
    prisma.customer.count({
      where: { status: "ACTIVE", createdAt: { lte: last30Start } },
    }),
    prisma.transaction.count({
      where: { status: "COMPLETED", createdAt: { gte: last30Start, lte: NOW } },
    }),
    prisma.transaction.count({
      where: {
        status: "COMPLETED",
        createdAt: { gte: prev30Start, lt: last30Start },
      },
    }),
    prisma.loan.aggregate({
      _sum: { balance: true },
      where: { status: { in: ["ACTIVE", "DELINQUENT"] } },
    }),
    prisma.account.groupBy({
      by: ["type"],
      _count: { _all: true },
      where: { status: "OPEN" },
    }),
    prisma.customer.findMany({ select: { createdAt: true } }),
  ]);

  // ----- Monthly series (revenue + tx count) -----
  const monthKeys = lastNMonthKeys(18, NOW);
  const byMonth = new Map<string, { fee: number; processed: number; count: number }>();
  for (const k of monthKeys) byMonth.set(k, { fee: 0, processed: 0, count: 0 });

  // ----- Category aggregation -----
  const catMap = new Map<string, { volumeUsd: number; count: number }>();
  // ----- Channel split -----
  const channelMap = new Map<string, number>();

  let revenue30 = 0;
  let revenuePrev30 = 0;
  let absVolumeTotal = 0;
  let txCountForAvg = 0;

  for (const t of completedTx) {
    const key = monthKey(t.createdAt);
    const bucket = byMonth.get(key);
    const absUsd = Math.abs(t.amountUsd);

    if (bucket) {
      bucket.count += 1;
      bucket.processed += absUsd;
      if (t.category === "FEES") bucket.fee += absUsd;
    }

    // category
    const c = catMap.get(t.category) ?? { volumeUsd: 0, count: 0 };
    c.volumeUsd += absUsd;
    c.count += 1;
    catMap.set(t.category, c);

    // channel
    channelMap.set(t.channel, (channelMap.get(t.channel) ?? 0) + 1);

    absVolumeTotal += absUsd;
    txCountForAvg += 1;

    // revenue 30 / prev 30
    const isFee = t.category === "FEES";
    const contrib = (isFee ? absUsd : 0) + absUsd * 0.012;
    if (t.createdAt >= last30Start && t.createdAt <= NOW) revenue30 += contrib;
    else if (t.createdAt >= prev30Start && t.createdAt < last30Start)
      revenuePrev30 += contrib;
  }

  const revenueSeries: TimeseriesPoint[] = monthKeys.map((k) => {
    const b = byMonth.get(k)!;
    return {
      month: k,
      label: monthLabel(k),
      revenueUsd: Math.round(revenueFromVolume(b.fee, b.processed)),
      transactionCount: b.count,
    };
  });

  const totalRevenueUsd = revenueSeries.reduce((s, p) => s + p.revenueUsd, 0);

  const byCategory: CategoryDatum[] = Array.from(catMap.entries())
    .map(([category, v]) => ({
      category,
      volumeUsd: Math.round(v.volumeUsd),
      count: v.count,
    }))
    .sort((a, b) => b.volumeUsd - a.volumeUsd);

  const channelSplit: SplitDatum[] = Array.from(channelMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);

  const accountTypeSplit: SplitDatum[] = accounts
    .map((a) => ({ name: a.type, value: a._count._all }))
    .sort((a, b) => b.value - a.value);

  // ----- Customer growth (new + cumulative per month over window) -----
  const newByMonth = new Map<string, number>();
  for (const k of monthKeys) newByMonth.set(k, 0);
  let priorCount = 0;
  for (const c of customers) {
    const k = monthKey(c.createdAt);
    if (newByMonth.has(k)) newByMonth.set(k, (newByMonth.get(k) ?? 0) + 1);
    else if (c.createdAt < new Date(`${monthKeys[0]}-01T00:00:00.000Z`)) priorCount += 1;
  }
  let cumulative = priorCount;
  const customerGrowth: CustomerGrowthPoint[] = monthKeys.map((k) => {
    const n = newByMonth.get(k) ?? 0;
    cumulative += n;
    return {
      month: k,
      label: monthLabel(k),
      newCustomers: n,
      cumulativeCustomers: cumulative,
    };
  });

  const avgTransactionValueUsd =
    txCountForAvg > 0 ? absVolumeTotal / txCountForAvg : 0;

  const kpi: Kpi = {
    totalRevenueUsd,
    activeCustomers,
    transactions30d: tx30,
    avgTransactionValueUsd,
    loanPortfolioBalanceUsd: loanAgg._sum.balance ?? 0,
    revenueDeltaPct:
      revenuePrev30 > 0 ? ((revenue30 - revenuePrev30) / revenuePrev30) * 100 : 0,
    customersDeltaPct:
      activeCustomersPrev > 0
        ? ((activeCustomers - activeCustomersPrev) / activeCustomersPrev) * 100
        : 0,
    transactions30dDeltaPct:
      txPrev30 > 0 ? ((tx30 - txPrev30) / txPrev30) * 100 : 0,
  };

  return {
    kpi,
    revenueSeries,
    byCategory,
    customerGrowth,
    channelSplit,
    accountTypeSplit,
  };
}

// ---------------------------------------------------------------------------
// Transactions — server-side pagination / sort / filter (used by route handler)
// ---------------------------------------------------------------------------
export async function getTransactions(
  q: TransactionsQuery
): Promise<Paginated<TransactionRow>> {
  const where: Prisma.TransactionWhereInput = {};

  if (q.category) where.category = q.category;
  if (q.channel) where.channel = q.channel;
  if (q.from || q.to) {
    where.createdAt = {};
    if (q.from) where.createdAt.gte = new Date(q.from);
    if (q.to) {
      // make `to` inclusive of the whole day
      const end = new Date(q.to);
      end.setUTCHours(23, 59, 59, 999);
      where.createdAt.lte = end;
    }
  }
  if (q.search) {
    where.OR = [
      { merchant: { contains: q.search } },
      { description: { contains: q.search } },
      { customer: { firstName: { contains: q.search } } },
      { customer: { lastName: { contains: q.search } } },
    ];
  }

  const orderBy: Prisma.TransactionOrderByWithRelationInput =
    q.sort === "customerName"
      ? { customer: { lastName: q.dir } }
      : { [q.sort]: q.dir };

  const [total, records] = await Promise.all([
    prisma.transaction.count({ where }),
    prisma.transaction.findMany({
      where,
      orderBy,
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
      include: { customer: { select: { firstName: true, lastName: true } } },
    }),
  ]);

  const rows: TransactionRow[] = records.map((t) => ({
    id: t.id,
    createdAt: t.createdAt.toISOString(),
    customerName: `${t.customer.firstName} ${t.customer.lastName}`,
    customerId: t.customerId,
    merchant: t.merchant,
    category: t.category,
    channel: t.channel,
    status: t.status,
    currency: t.currency,
    amount: t.amount,
    amountUsd: t.amountUsd,
  }));

  return {
    rows,
    page: q.page,
    pageSize: q.pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / q.pageSize)),
  };
}

export async function getTransactionFacets(): Promise<{
  categories: string[];
  channels: string[];
}> {
  const [cats, chans] = await Promise.all([
    prisma.transaction.findMany({
      distinct: ["category"],
      select: { category: true },
      orderBy: { category: "asc" },
    }),
    prisma.transaction.findMany({
      distinct: ["channel"],
      select: { channel: true },
      orderBy: { channel: "asc" },
    }),
  ]);
  return {
    categories: cats.map((c) => c.category),
    channels: chans.map((c) => c.channel),
  };
}

// ---------------------------------------------------------------------------
// Customers list + detail (server components query these directly)
// ---------------------------------------------------------------------------
export async function getCustomers(opts: {
  search?: string;
  segment?: string;
  page?: number;
  pageSize?: number;
}): Promise<Paginated<CustomerListItem>> {
  const page = opts.page ?? 1;
  const pageSize = opts.pageSize ?? 20;

  const where: Prisma.CustomerWhereInput = {};
  if (opts.segment) where.segment = opts.segment;
  if (opts.search) {
    where.OR = [
      { firstName: { contains: opts.search } },
      { lastName: { contains: opts.search } },
      { email: { contains: opts.search } },
      { city: { contains: opts.search } },
    ];
  }

  const [total, customers] = await Promise.all([
    prisma.customer.count({ where }),
    prisma.customer.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { accounts: { select: { balance: true, currency: true } } },
    }),
  ]);

  const fx: Record<string, number> = {
    USD: 1,
    EUR: 1.08,
    GBP: 1.27,
    MXN: 0.058,
    HNL: 0.04,
  };

  const rows: CustomerListItem[] = customers.map((c) => ({
    id: c.id,
    name: `${c.firstName} ${c.lastName}`,
    email: c.email,
    country: c.country,
    city: c.city,
    segment: c.segment,
    status: c.status,
    riskScore: c.riskScore,
    createdAt: c.createdAt.toISOString(),
    accountCount: c.accounts.length,
    totalBalanceUsd: c.accounts.reduce(
      (s, a) => s + a.balance * (fx[a.currency] ?? 1),
      0
    ),
  }));

  return {
    rows,
    page,
    pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getCustomerDetail(
  id: string
): Promise<CustomerDetail | null> {
  const c = await prisma.customer.findUnique({
    where: { id },
    include: {
      accounts: { orderBy: { openedAt: "asc" } },
      loans: { orderBy: { originatedAt: "desc" } },
    },
  });
  if (!c) return null;

  const [recent, volAgg, txCount] = await Promise.all([
    prisma.transaction.findMany({
      where: { customerId: id },
      orderBy: { createdAt: "desc" },
      take: 12,
    }),
    prisma.transaction.aggregate({
      where: { customerId: id, status: "COMPLETED" },
      _sum: { amountUsd: true },
    }),
    prisma.transaction.count({ where: { customerId: id } }),
  ]);

  const fx: Record<string, number> = {
    USD: 1,
    EUR: 1.08,
    GBP: 1.27,
    MXN: 0.058,
    HNL: 0.04,
  };

  const totalBalanceUsd = c.accounts.reduce(
    (s, a) => s + a.balance * (fx[a.currency] ?? 1),
    0
  );
  const activeLoansBalanceUsd = c.loans
    .filter((l) => l.status === "ACTIVE" || l.status === "DELINQUENT")
    .reduce((s, l) => s + l.balance, 0);

  const recentTransactions: TransactionRow[] = recent.map((t) => ({
    id: t.id,
    createdAt: t.createdAt.toISOString(),
    customerName: `${c.firstName} ${c.lastName}`,
    customerId: c.id,
    merchant: t.merchant,
    category: t.category,
    channel: t.channel,
    status: t.status,
    currency: t.currency,
    amount: t.amount,
    amountUsd: t.amountUsd,
  }));

  return {
    id: c.id,
    name: `${c.firstName} ${c.lastName}`,
    email: c.email,
    country: c.country,
    city: c.city,
    segment: c.segment,
    status: c.status,
    riskScore: c.riskScore,
    createdAt: c.createdAt.toISOString(),
    kpi: {
      totalBalanceUsd,
      lifetimeVolumeUsd: Math.abs(volAgg._sum.amountUsd ?? 0),
      transactionCount: txCount,
      activeLoansBalanceUsd,
    },
    accounts: c.accounts.map((a) => ({
      id: a.id,
      type: a.type,
      currency: a.currency,
      balance: a.balance,
      status: a.status,
      openedAt: a.openedAt.toISOString(),
    })),
    loans: c.loans.map((l) => ({
      id: l.id,
      type: l.type,
      principal: l.principal,
      balance: l.balance,
      interestRate: l.interestRate,
      status: l.status,
      monthlyPayment: l.monthlyPayment,
    })),
    recentTransactions,
  };
}
