import { KpiCardSkeleton } from "@/components/ui/Skeleton";

export default function CustomerDetailLoading() {
  return (
    <div className="space-y-6">
      <div className="skeleton h-4 w-32 rounded-lg" />
      <div className="card flex items-center gap-4 p-6">
        <div className="skeleton h-14 w-14 rounded-2xl" />
        <div className="space-y-2">
          <div className="skeleton h-5 w-40 rounded" />
          <div className="skeleton h-4 w-56 rounded" />
        </div>
      </div>
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <KpiCardSkeleton key={i} />
        ))}
      </section>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <div className="card h-72 lg:col-span-2 skeleton" />
        <div className="card h-72 lg:col-span-3 skeleton" />
      </div>
    </div>
  );
}
