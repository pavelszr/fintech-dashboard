import Link from "next/link";

export default function NotFound() {
  return (
    <div className="card mx-auto max-w-md p-10 text-center">
      <p className="text-4xl font-semibold tracking-tight text-brand-600">404</p>
      <h2 className="mt-2 text-lg font-semibold text-content">Page not found</h2>
      <p className="mt-1 text-sm text-content-muted">
        The page you’re looking for doesn’t exist.
      </p>
      <Link href="/" className="btn-primary mt-5 inline-flex">
        Back to dashboard
      </Link>
    </div>
  );
}
