import Link from "next/link";
import { CustomersIcon } from "@/components/icons";

export default function CustomerNotFound() {
  return (
    <div className="card mx-auto max-w-md p-10 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-subtle text-content-subtle">
        <CustomersIcon className="h-5 w-5" />
      </div>
      <h2 className="text-lg font-semibold text-content">Customer not found</h2>
      <p className="mt-1 text-sm text-content-muted">
        We couldn’t find a customer with that ID. They may have been removed.
      </p>
      <Link href="/customers" className="btn-primary mt-5 inline-flex">
        Back to customers
      </Link>
    </div>
  );
}
