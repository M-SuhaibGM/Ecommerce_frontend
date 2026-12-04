"use client";

import Link from "next/link";
import { ArrowRight, Heart } from "lucide-react";
import { ProductGrid } from "@/components/product-grid";
import { buttonVariants } from "@/components/ui/button";
import { products } from "@/lib/products";
import { useWishlist } from "@/lib/wishlist";

export default function WishlistPage() {
  const wishlist = useWishlist();
  const savedProducts = wishlist.flatMap((productId) => {
    const product = products.find((entry) => entry.id === productId);
    return product ? [product] : [];
  });

  if (savedProducts.length === 0) {
    return (
      <div className="page-wrap flex min-h-[52vh] flex-col items-center justify-center py-16 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-[#ecece4] text-[#617565]">
          <Heart aria-hidden="true" size={22} strokeWidth={1.5} />
        </div>
        <p className="mt-6 text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
          YOUR WISHLIST
        </p>
        <h1 className="font-display mt-3 text-4xl tracking-[-0.05em] text-[#2f3d33]">
          Nothing here just yet.
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-6 text-[#777a71]">
          Save the pieces you love and they&apos;ll be waiting for you here.
        </p>
        <Link
          href="/products"
          className={buttonVariants({
            className: "mt-7 h-11 rounded-sm px-6",
          })}
        >
          Explore the collection <ArrowRight size={15} />
        </Link>
      </div>
    );
  }

  return (
    <div className="page-wrap pb-16 pt-10 md:pb-24 md:pt-16">
      <div className="border-b border-[#e2e1d9] pb-7">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
          YOUR WISHLIST
        </p>
        <h1 className="font-display mt-2 text-5xl tracking-[-0.06em] text-[#2f3d33]">
          Kept close.
        </h1>
        <p className="mt-3 text-sm text-[#777a71]">
          {savedProducts.length} saved{" "}
          {savedProducts.length === 1 ? "piece" : "pieces"}
        </p>
      </div>
      <div className="mt-8">
        <ProductGrid products={savedProducts} />
      </div>
    </div>
  );
}
