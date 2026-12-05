"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CircleAlert, Heart, RefreshCw } from "lucide-react";
import { ProductGrid } from "@/components/product-grid";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiRequest } from "@/lib/api";
import {
  normalizeStorefrontProduct,
  type Product,
  type StorefrontProductRecord,
} from "@/lib/products";
import { useWishlist } from "@/lib/wishlist";

type WishlistProductsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; products: Product[] };

export default function WishlistPage() {
  const wishlist = useWishlist();
  const [reloadKey, setReloadKey] = useState(0);
  const [productsState, setProductsState] = useState<WishlistProductsState>({
    status: "loading",
  });

  useEffect(() => {
    let active = true;

    apiRequest<{ products: StorefrontProductRecord[] }>("/products")
      .then(({ products }) => {
        if (active) {
          setProductsState({
            status: "ready",
            products: products.map(normalizeStorefrontProduct),
          });
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setProductsState({
            status: "error",
            message:
              requestError instanceof Error
                ? requestError.message
                : "Could not load products.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (productsState.status === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading wishlist"
        className="page-wrap min-h-[50vh] pb-16 pt-10 md:pt-16"
      >
        <div className="border-b border-[#e2e1d9] pb-7">
          <Skeleton className="h-3 w-28 bg-[#e6e9df]" />
          <Skeleton className="mt-4 h-12 w-64 max-w-full bg-[#e6e9df]" />
          <Skeleton className="mt-4 h-3 w-32 bg-[#e6e9df]" />
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton
              key={index}
              className="aspect-[4/5] w-full rounded-sm bg-[#e6e9df]"
            />
          ))}
        </div>
      </div>
    );
  }

  if (productsState.status === "error") {
    return (
      <div className="page-wrap flex min-h-[52vh] flex-col items-center justify-center py-16 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-[#fbf2ef] text-[#9b5146]">
          <CircleAlert aria-hidden="true" size={22} />
        </div>
        <h1 className="font-display mt-6 text-4xl tracking-[-0.05em] text-[#2f3d33]">
          Could not load your wishlist.
        </h1>
        <p role="alert" className="mt-3 max-w-sm text-sm leading-6 text-[#9b625a]">
          {productsState.message}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setProductsState({ status: "loading" });
            setReloadKey((key) => key + 1);
          }}
          className="mt-7 h-11 rounded-sm"
        >
          <RefreshCw size={14} /> Try again
        </Button>
      </div>
    );
  }

  const savedProducts = wishlist.flatMap((productId) => {
    const product = productsState.products.find(
      (entry) => entry.id === productId,
    );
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
