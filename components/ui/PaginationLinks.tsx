import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

type Props = {
  basePath: string;
  page: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
};

function buildHref(
  basePath: string,
  searchParams: Record<string, string | undefined>,
  page: number
): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParams)) {
    if (v && k !== "page") p.set(k, v);
  }
  if (page > 1) p.set("page", String(page));
  const qs = p.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function PaginationLinks({
  basePath,
  page,
  totalPages,
  searchParams,
}: Props) {
  const prevDisabled = page <= 1;
  const nextDisabled = page >= totalPages;

  return (
    <div className="flex items-center justify-between border-t border-border px-4 py-3">
      <span className="text-xs text-content-subtle">
        Page {page} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        {prevDisabled ? (
          <span className="btn-ghost cursor-not-allowed px-2.5 py-1.5 opacity-50">
            <ChevronLeftIcon className="h-4 w-4" />
          </span>
        ) : (
          <Link
            href={buildHref(basePath, searchParams, page - 1)}
            className="btn-ghost px-2.5 py-1.5"
            aria-label="Previous page"
          >
            <ChevronLeftIcon className="h-4 w-4" />
          </Link>
        )}
        {nextDisabled ? (
          <span className="btn-ghost cursor-not-allowed px-2.5 py-1.5 opacity-50">
            <ChevronRightIcon className="h-4 w-4" />
          </span>
        ) : (
          <Link
            href={buildHref(basePath, searchParams, page + 1)}
            className="btn-ghost px-2.5 py-1.5"
            aria-label="Next page"
          >
            <ChevronRightIcon className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}
