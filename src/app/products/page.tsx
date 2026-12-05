import { Suspense } from "react";
import { ProductCatalog } from "@/components/product-catalog";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category = "All", q = "" } = await searchParams;

  return (
    <Suspense>
      <ProductCatalog
        key={`${category}:${q}`}
        initialCategory={category}
        initialQuery={q}
      />
    </Suspense>
  );
}
