import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Leaf,
  PackageCheck,
} from "lucide-react";
import { AddToCartButton } from "@/components/add-to-cart-button";
import { ProductGrid } from "@/components/product-grid";
import { ProductImage } from "@/components/product-image";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatPrice, getProduct, products } from "@/lib/products";

export function generateStaticParams() {
  return products.map((product) => ({ slug: product.slug }));
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = getProduct(slug);
  if (!product) notFound();

  const related = products
    .filter(
      (item) => item.category === product.category && item.id !== product.id,
    )
    .slice(0, 4);

  return (
    <div className="page-wrap pb-16 pt-8 md:pb-24 md:pt-12">
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-xs text-[#777a71] transition hover:text-[#2f493e]"
      >
        <ArrowLeft size={14} /> Back to the collection
      </Link>

      <div className="mt-7 grid gap-9 md:grid-cols-2 md:gap-16">
        <div
          className="group relative aspect-[4/5] overflow-hidden bg-[#eeede8]"
          style={{ backgroundColor: product.color }}
        >
          <ProductImage
            src={product.images[0]}
            fallbackSrc={product.fallbackImage ?? "/images/arc-lamp.svg"}
            alt={product.name}
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
          />
          <div className="absolute left-4 top-4 flex flex-wrap gap-2">
            <Badge className="rounded-full border-0 bg-[#fffefa]/95 px-3 py-1 text-[9px] font-medium tracking-[0.1em] text-[#44584c] shadow-sm">
              {product.badge ?? "FORMA OBJECT"}
            </Badge>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/15 to-transparent" />
        </div>
        <div className="flex flex-col justify-center py-2 md:sticky md:top-28 md:self-start md:py-8">
          <div className="flex items-center gap-3">
            <Badge
              variant="secondary"
              className="rounded-full border-0 bg-[#e6e9df] px-3 py-1 text-[9px] font-medium uppercase tracking-[0.14em] text-[#526750]"
            >
              {product.category}
            </Badge>
            <span className="text-[10px] tracking-[0.08em] text-[#92958b]">
              ITEM {product.sku}
            </span>
          </div>
          <h1 className="font-display mt-5 text-5xl leading-[0.98] tracking-[-0.06em] text-[#2f3d33] md:text-6xl">
            {product.name}
          </h1>
          <p className="mt-5 text-xl font-medium tracking-tight text-[#3e493f]">
            {formatPrice(product.price)}
          </p>
          <p className="mt-5 max-w-lg text-sm leading-7 text-[#73776e]">
            {product.description}
          </p>

          <div className="mt-7 grid max-w-md gap-3 border-y border-[#e2e1d9] py-5">
            <div className="flex items-center gap-3 text-xs text-[#59645b]">
              <Check size={16} className="text-[#788b76]" />
              {product.stock > 0
                ? "In stock and ready for a new home"
                : "Currently out of stock"}
            </div>
            <div className="flex items-center gap-3 text-xs text-[#59645b]">
              <PackageCheck size={16} className="text-[#788b76]" />
              Shipping options shown at checkout
            </div>
            <div className="flex items-center gap-3 text-xs text-[#59645b]">
              <Leaf size={16} className="text-[#788b76]" />
              Thoughtfully made in small batches
            </div>
          </div>

          <div className="mt-6 max-w-md">
            <AddToCartButton
              product={product}
              showQuantitySelector
              className="h-12 w-full rounded-sm bg-[#2f493e] text-sm hover:bg-[#24392f]"
            />
            <p className="mt-3 text-center text-[10px] leading-5 text-[#92958b]">
              Secure checkout · Payment arrangements are handled outside this
              preview
            </p>
            <Link
              href="/cart"
              className={buttonVariants({
                variant: "outline",
                className:
                  "mt-3 h-11 w-full rounded-sm border-[#d9dbd2] bg-transparent text-xs",
              })}
            >
              View your bag <ArrowRight size={15} />
            </Link>
          </div>
          <Link
            href="/products"
            className="mt-4 inline-flex h-10 w-fit items-center text-xs text-[#73776e] transition hover:text-[#2f493e]"
          >
            Continue browsing
          </Link>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-[#e2e1d9] pt-12">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
                MADE TO GO TOGETHER
              </p>
              <h2 className="font-display mt-2 text-3xl tracking-[-0.04em] text-[#2f3d33]">
                More from {product.category.toLowerCase()}
              </h2>
            </div>
            <Link href="/products" className="text-xs text-[#5e6d60]">
              Shop all
            </Link>
          </div>
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  );
}
