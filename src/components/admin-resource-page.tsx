import { DataResource } from "@/components/data-resource";

export function AdminResourcePage({
  title,
  description,
  endpoint,
  emptyTitle,
  emptyDescription,
  action,
}: {
  title: string;
  description: string;
  endpoint: string;
  emptyTitle: string;
  emptyDescription: string;
  action?: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl tracking-[-0.04em] text-[#344238]">
            {title}
          </h2>
          <p className="mt-2 max-w-lg text-xs leading-5 text-[#85887f]">
            {description}
          </p>
        </div>
        {action}
      </div>
      <DataResource
        endpoint={endpoint}
        emptyTitle={emptyTitle}
        emptyDescription={emptyDescription}
      />
    </section>
  );
}
