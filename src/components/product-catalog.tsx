"use client";

import { useMemo, useState } from "react";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductGrid } from "@/components/product-grid";
import { Input } from "@/components/ui/input";
import type { Product } from "@/lib/products";
import { categories } from "@/lib/products";

export function ProductCatalog({
  products,
  initialCategory,
  initialQuery,
}: {
  products: Product[];
  initialCategory: string;
  initialQuery: string;
}) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState("featured");

  const visibleProducts = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesCategory =
        category === "All" || product.category === category;
      const matchesSearch = `${product.name} ${product.category}`
        .toLowerCase()
        .includes(query.trim().toLowerCase());
      return matchesCategory && matchesSearch;
    });

    if (sort === "price-low") return filtered.sort((a, b) => a.price - b.price);
    if (sort === "price-high") return filtered.sort((a, b) => b.price - a.price);
    return filtered;
  }, [category, products, query, sort]);

  return (
    <div className="page-wrap pb-12 pt-10 md:pb-20 md:pt-16">
      <section
        className="relative isolate flex min-h-[350px] flex-col justify-center overflow-hidden rounded-sm border border-[#d9d9cf] p-6 sm:min-h-[410px] sm:p-10 md:p-12"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(247,246,242,.96) 0%, rgba(247,246,242,.86) 35%, rgba(247,246,242,.38) 65%, rgba(247,246,242,.08) 100%), url('/images/living-room.svg')",
          backgroundPosition: "center 56%",
          backgroundSize: "cover",
        }}
      >
        <div className="max-w-lg">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#667866]">
            THE FORMA COLLECTION
          </p>
          <h1 className="font-display mt-3 text-5xl tracking-[-0.06em] text-[#2f3d33] md:text-6xl">
            Shop all pieces
          </h1>
          <p className="mt-5 max-w-lg text-sm leading-6 text-[#626a60]">
            Objects for slower mornings, shared tables, and all the in-between
            moments that make a home.
          </p>
          <p className="mt-6 w-fit rounded-full border border-white/70 bg-[#f7f6f2]/85 px-4 py-2 text-xs text-[#626a60] backdrop-blur-sm">
            {visibleProducts.length} considered{" "}
            {visibleProducts.length === 1 ? "piece" : "pieces"}
          </p>
        </div>
      </section>

      <div className="flex flex-col gap-5 py-7 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              className={`shrink-0 rounded-full border px-4 py-2 text-[11px] transition ${
                category === item
                  ? "border-[#2f493e] bg-[#2f493e] text-white"
                  : "border-[#deded6] text-[#62675f] hover:border-[#8f9b8e]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="flex gap-3">
          <label className="relative flex-1 sm:w-64">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8b8e84]"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find something…"
              aria-label="Search products"
              className="h-10 rounded-full border-[#deded6] bg-transparent pl-9 text-xs shadow-none"
            />
          </label>
          <label className="relative flex min-w-[142px] items-center">
            <SlidersHorizontal
              size={14}
              className="pointer-events-none absolute left-3 text-[#7a8077]"
            />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort products"
              className="h-10 w-full appearance-none rounded-full border border-[#deded6] bg-transparent pl-9 pr-3 text-xs text-[#5b625a] outline-none focus:border-[#809082]"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
            </select>
          </label>
        </div>
      </div>

      <ProductGrid products={visibleProducts} />
    </div>
  );
}
