import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section
      aria-busy="true"
      aria-label="Loading page content"
      className="page-wrap min-h-[55vh] space-y-8 py-12 md:py-16"
    >
      <div className="space-y-4">
        <Skeleton className="h-3 w-24 bg-[#e6e9df]" />
        <Skeleton className="h-10 w-2/3 max-w-lg bg-[#e6e9df] md:h-14" />
        <Skeleton className="h-4 w-full max-w-md bg-[#e6e9df]" />
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="space-y-3">
            <Skeleton className="aspect-[4/5] w-full rounded-sm bg-[#e6e9df]" />
            <Skeleton className="h-3 w-2/3 bg-[#e6e9df]" />
            <Skeleton className="h-3 w-1/3 bg-[#e6e9df]" />
          </div>
        ))}
      </div>
    </section>
  );
}
