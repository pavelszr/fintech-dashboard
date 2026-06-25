import { NextResponse, type NextRequest } from "next/server";
import { getTransactions } from "@/lib/queries";
import type {
  SortDir,
  TransactionSortField,
  TransactionsQuery,
  TransactionsResponse,
} from "@/lib/types";

export const dynamic = "force-dynamic";

const SORT_FIELDS: TransactionSortField[] = [
  "createdAt",
  "amountUsd",
  "category",
  "merchant",
  "customerName",
];

function parseQuery(searchParams: URLSearchParams): TransactionsQuery {
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const pageSizeRaw = Number(searchParams.get("pageSize")) || 15;
  const pageSize = Math.min(100, Math.max(5, pageSizeRaw));

  const sortRaw = searchParams.get("sort") as TransactionSortField | null;
  const sort: TransactionSortField =
    sortRaw && SORT_FIELDS.includes(sortRaw) ? sortRaw : "createdAt";

  const dir: SortDir = searchParams.get("dir") === "asc" ? "asc" : "desc";

  const norm = (v: string | null) => (v && v.trim() !== "" ? v.trim() : null);

  return {
    page,
    pageSize,
    sort,
    dir,
    category: norm(searchParams.get("category")),
    channel: norm(searchParams.get("channel")),
    search: norm(searchParams.get("search")),
    from: norm(searchParams.get("from")),
    to: norm(searchParams.get("to")),
  };
}

export async function GET(req: NextRequest) {
  try {
    const query = parseQuery(req.nextUrl.searchParams);
    const result = await getTransactions(query);

    const body: TransactionsResponse = { ...result, query };
    return NextResponse.json(body, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("[/api/transactions] error", err);
    return NextResponse.json(
      { error: "Failed to load transactions" },
      { status: 500 }
    );
  }
}
