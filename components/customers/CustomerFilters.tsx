"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { SearchIcon } from "@/components/icons";

const SEGMENTS = ["RETAIL", "PREMIUM", "BUSINESS"];

export function CustomerFilters() {
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");
  const segment = params.get("segment") ?? "";

  // Debounced push of the search term into the URL (server component re-queries).
  useEffect(() => {
    const id = setTimeout(() => {
      const next = new URLSearchParams(Array.from(params.entries()));
      if (search) next.set("search", search);
      else next.delete("search");
      next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `/customers?${qs}` : "/customers");
    }, 350);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function setSegment(value: string) {
    const next = new URLSearchParams(Array.from(params.entries()));
    if (value) next.set("segment", value);
    else next.delete("segment");
    next.delete("page");
    const qs = next.toString();
    router.replace(qs ? `/customers?${qs}` : "/customers");
  }

  return (
    <div className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-content-subtle" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, email or city…"
          className="input pl-9"
        />
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setSegment("")}
          className={`btn px-3 py-2 text-sm ${
            segment === ""
              ? "bg-brand-600 text-white"
              : "btn-ghost"
          }`}
        >
          All
        </button>
        {SEGMENTS.map((s) => (
          <button
            key={s}
            onClick={() => setSegment(s)}
            className={`btn px-3 py-2 text-sm ${
              segment === s ? "bg-brand-600 text-white" : "btn-ghost"
            }`}
          >
            {s.charAt(0) + s.slice(1).toLowerCase()}
          </button>
        ))}
      </div>
    </div>
  );
}
