import { Suspense } from "react";
import { ProductCatalog } from "@/components/product-catalog";
import { products } from "@/lib/products";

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
        products={products.filter((product) => product.isActive)}
        initialCategory={category}
        initialQuery={q}
      />
    </Suspense>
  );
}
