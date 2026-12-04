"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Eye, Star } from "lucide-react";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/products";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductImage } from "@/components/product-image";
import { WishlistButton } from "@/components/wishlist-button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  return (
    <Sheet open={quickViewOpen} onOpenChange={setQuickViewOpen}>
      <article className="group">
        <div
          className="relative aspect-[4/5] overflow-hidden rounded-[3px]"
          style={{ backgroundColor: product.color }}
        >
          <Link
            href={`/products/${product.slug}`}
            className="absolute inset-0"
            aria-label={`View ${product.name}`}
          >
            <ProductImage
              src={product.images[0]}
              fallbackSrc={product.fallbackImage ?? "/images/arc-lamp.svg"}
              alt={product.name}
              priority={priority}
              sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw"
              className="object-cover transition duration-700 group-hover:scale-[1.04]"
            />
          </Link>
          <button
            type="button"
            onClick={() => setQuickViewOpen(true)}
            className="absolute left-1/2 top-1/2 z-10 inline-flex h-11 -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-sm bg-[#f8f6f0]/95 px-5 text-xs font-medium text-[#2f493e] shadow-sm transition hover:bg-white md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
            aria-label={`Quick view ${product.name}`}
          >
            <Eye size={15} />
            Quick view
          </button>
          <WishlistButton product={product} />
          {product.badge && (
            <Badge className="absolute left-3 top-3 rounded-full border-0 bg-[#f8f6f0]/95 px-3 py-1 text-[9px] font-medium tracking-[0.1em] text-[#44584c] shadow-none">
              {product.badge}
            </Badge>
          )}
          <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100">
            <AddToCartButton
              product={product}
              className="h-11 w-full rounded-sm bg-[#f8f6f0] text-[#2f493e] hover:bg-white"
            />
          </div>
          <Link
            href={`/products/${product.slug}`}
            className="absolute bottom-3 right-3 inline-flex size-10 items-center justify-center rounded-full bg-[#f8f6f0]/95 text-[#34493e] transition hover:bg-white md:opacity-0 md:group-hover:opacity-100"
            aria-label={`View ${product.name}`}
          >
            <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="flex items-start justify-between gap-3 pt-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#92958b]">
              {product.category}
            </p>
            <Link
              href={`/products/${product.slug}`}
              className="mt-1 inline-block font-display text-[19px] tracking-[-0.02em] text-[#303830] hover:text-[#667d6c]"
            >
              {product.name}
            </Link>
          </div>
          <p className="pt-4 text-sm text-[#454c44]">
            {formatPrice(product.price)}
          </p>
        </div>
        <div className="mt-3 md:hidden">
          <AddToCartButton
            product={product}
            className="h-10 w-full rounded-sm bg-[#e8e9e1] text-[#2f493e] hover:bg-[#dfe2d7]"
          />
        </div>
      </article>
      <SheetContent className="w-full overflow-y-auto border-l border-[#e2e1d9] bg-[#f8f6f0] p-5 sm:max-w-lg sm:p-8">
        <div
          className="relative mt-8 aspect-[4/3] overflow-hidden rounded-sm"
          style={{ backgroundColor: product.color }}
        >
          <ProductImage
            src={product.images[0]}
            fallbackSrc={product.fallbackImage ?? "/images/arc-lamp.svg"}
            alt={product.name}
            priority={priority}
            sizes="(max-width: 640px) 100vw, 512px"
            className="object-cover"
          />
        </div>
        <div className="flex items-center justify-between gap-4">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#92958b]">
            {product.category}
          </p>
          {product.badge && (
            <Badge className="rounded-full border-0 bg-[#e6e9df] px-3 py-1 text-[9px] font-medium tracking-[0.1em] text-[#44584c] shadow-none">
              {product.badge}
            </Badge>
          )}
        </div>
        <SheetTitle className="font-display text-3xl tracking-[-0.04em] text-[#303830]">
          {product.name}
        </SheetTitle>
        <p className="text-lg font-medium text-[#454c44]">
          {formatPrice(product.price)}
        </p>
        <div className="flex items-center gap-2 text-xs text-[#85887f]">
          <Star size={15} aria-hidden="true" />
          <span>Not rated yet</span>
        </div>
        <SheetDescription className="text-sm leading-7 text-[#73776e]">
          {product.description}
        </SheetDescription>
        <AddToCartButton
          product={product}
          className="h-12 w-full rounded-sm bg-[#2f493e] text-sm hover:bg-[#24392f]"
        />
      </SheetContent>
    </Sheet>
  );
}
