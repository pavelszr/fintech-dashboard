// Shared, typed shapes for API responses and chart/query helpers.
// Keeping these in one place lets both server components and the route handler
// agree on the contract — no `any` at the boundaries.

export type Kpi = {
  totalRevenueUsd: number;
  activeCustomers: number;
  transactions30d: number;
  avgTransactionValueUsd: number;
  loanPortfolioBalanceUsd: number;
  // deltas vs the previous comparable period (percentage points, can be negative)
  revenueDeltaPct: number;
  customersDeltaPct: number;
  transactions30dDeltaPct: number;
};

export type TimeseriesPoint = {
  month: string; // "YYYY-MM"
  label: string; // "Jan 2025"
  revenueUsd: number;
  transactionCount: number;
};

export type CategoryDatum = {
  category: string;
  volumeUsd: number; // absolute USD volume
  count: number;
};

export type CustomerGrowthPoint = {
  month: string;
  label: string;
  newCustomers: number;
  cumulativeCustomers: number;
};

export type SplitDatum = {
  name: string;
  value: number;
};

export type DashboardData = {
  kpi: Kpi;
  revenueSeries: TimeseriesPoint[];
  byCategory: CategoryDatum[];
  customerGrowth: CustomerGrowthPoint[];
  channelSplit: SplitDatum[];
  accountTypeSplit: SplitDatum[];
};

// ---- Transactions API ----

export type TransactionRow = {
  id: string;
  createdAt: string; // ISO
  customerName: string;
  customerId: string;
  merchant: string;
  category: string;
  channel: string;
  status: string;
  currency: string;
  amount: number;
  amountUsd: number;
};

export type TransactionSortField =
  | "createdAt"
  | "amountUsd"
  | "category"
  | "merchant"
  | "customerName";

export type SortDir = "asc" | "desc";

export type TransactionsQuery = {
  page: number;
  pageSize: number;
  sort: TransactionSortField;
  dir: SortDir;
  category: string | null;
  channel: string | null;
  search: string | null;
  from: string | null; // ISO date
  to: string | null; // ISO date
};

export type Paginated<T> = {
  rows: T[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

export type TransactionsResponse = Paginated<TransactionRow> & {
  query: TransactionsQuery;
};

// ---- Customer detail ----

export type CustomerListItem = {
  id: string;
  name: string;
  email: string;
  country: string;
  city: string;
  segment: string;
  status: string;
  riskScore: number;
  createdAt: string;
  accountCount: number;
  totalBalanceUsd: number;
};

export type CustomerDetail = {
  id: string;
  name: string;
  email: string;
  country: string;
  city: string;
  segment: string;
  status: string;
  riskScore: number;
  createdAt: string;
  kpi: {
    totalBalanceUsd: number;
    lifetimeVolumeUsd: number;
    transactionCount: number;
    activeLoansBalanceUsd: number;
  };
  accounts: {
    id: string;
    type: string;
    currency: string;
    balance: number;
    status: string;
    openedAt: string;
  }[];
  loans: {
    id: string;
    type: string;
    principal: number;
    balance: number;
    interestRate: number;
    status: string;
    monthlyPayment: number;
  }[];
  recentTransactions: TransactionRow[];
};
