"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="card mx-auto max-w-md p-10 text-center">
      <h2 className="text-lg font-semibold text-content">Something went wrong</h2>
      <p className="mt-1 text-sm text-content-muted">
        {error.message || "An unexpected error occurred while loading this page."}
      </p>
      <button onClick={() => reset()} className="btn-primary mt-5 inline-flex">
        Try again
      </button>
    </div>
  );
}
