import { LoadingSkeleton } from "@/components/ui/loading-skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading page" className="mx-auto max-w-[1376px] space-y-8 px-5 py-14 sm:px-8 lg:px-12">
      <LoadingSkeleton className="h-14 w-2/3 max-w-lg" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => <LoadingSkeleton key={item} className="h-64" />)}
      </div>
    </div>
  );
}
