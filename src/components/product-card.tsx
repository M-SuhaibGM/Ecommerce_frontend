import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/products";
import { Badge } from "@/components/ui/badge";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductImage } from "@/components/product-image";

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  return (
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
        <p className="pt-4 text-sm text-[#454c44]">{formatPrice(product.price)}</p>
      </div>
      <div className="mt-3 md:hidden">
        <AddToCartButton
          product={product}
          className="h-10 w-full rounded-sm bg-[#e8e9e1] text-[#2f493e] hover:bg-[#dfe2d7]"
        />
      </div>
    </article>
  );
}
