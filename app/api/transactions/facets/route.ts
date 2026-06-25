import { NextResponse } from "next/server";
import { getTransactionFacets } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const facets = await getTransactionFacets();
    return NextResponse.json(facets, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("[/api/transactions/facets] error", err);
    return NextResponse.json(
      { error: "Failed to load facets" },
      { status: 500 }
    );
  }
}
