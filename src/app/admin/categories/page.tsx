import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminResourcePage } from "@/components/admin-resource-page";
import { buttonVariants } from "@/components/ui/button";

export default function AdminCategoriesPage() {
  return (
    <AdminResourcePage
      title="Categories"
      description="Group products into clear, easy-to-browse collections."
      endpoint="/admin/categories"
      emptyTitle="No categories to show."
      emptyDescription="Create a category to organize products in your collection."
      action={
        <Link
          href="/admin/categories/new"
          className={buttonVariants({
            className: "h-10 shrink-0 rounded-sm px-4 text-xs",
          })}
        >
          <Plus size={15} /> New category
        </Link>
      }
    />
  );
}
