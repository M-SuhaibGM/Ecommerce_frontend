import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminResourcePage } from "@/components/admin-resource-page";
import { buttonVariants } from "@/components/ui/button";

export default function AdminProductsPage() {
  return (
    <AdminResourcePage
      title="Products"
      description="Keep product details, pricing, images, and stock up to date."
      endpoint="/admin/products"
      emptyTitle="Your collection starts here."
      emptyDescription="Create your first product to start building the collection."
      action={
        <Link
          href="/admin/products/new"
          className={buttonVariants({
            className: "h-10 shrink-0 rounded-sm px-4 text-xs",
          })}
        >
          <Plus size={15} /> New product
        </Link>
      }
    />
  );
}
