"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus, Trash2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ProductGrid } from "@/components/product-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { formatPrice, products, type Product } from "@/lib/products";
import { useIsClient } from "@/lib/use-is-client";
import { removeItem, setQuantity } from "@/store/cart-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { ProductImage } from "@/components/product-image";

export default function CartPage() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const hydrated = useAppSelector((state) => state.cart.hydrated);
  const hasMounted = useIsClient();
  const [pendingRemoval, setPendingRemoval] = useState<Product | null>(null);
  const cartProducts = items.flatMap((item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return product ? [{ product, quantity: item.quantity }] : [];
  });
  const subtotal = cartProducts.reduce(
    (total, item) => total + item.product.price * item.quantity,
    0,
  );
  const recommendedProducts = products
    .filter((product) => !items.some((item) => item.productId === product.id))
    .slice(0, 4);

  if (!hasMounted || !hydrated) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading your bag"
        className="page-wrap min-h-[50vh] space-y-8 pb-16 pt-10 md:pt-16"
      >
        <div className="space-y-3 border-b border-[#e2e1d9] pb-7">
          <Skeleton className="h-3 w-28 bg-[#e6e9df]" />
          <Skeleton className="h-12 w-64 max-w-full bg-[#e6e9df]" />
          <Skeleton className="h-3 w-40 bg-[#e6e9df]" />
        </div>
        <div className="grid gap-10 lg:grid-cols-[1fr_340px] lg:gap-16">
          <div className="divide-y divide-[#e2e1d9]">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="grid grid-cols-[88px_1fr_auto] gap-4 py-5 sm:grid-cols-[112px_1fr_auto] sm:gap-6"
              >
                <Skeleton className="aspect-[4/5] w-full rounded-sm bg-[#e6e9df]" />
                <div className="space-y-3 py-1">
                  <Skeleton className="h-3 w-16 bg-[#e6e9df]" />
                  <Skeleton className="h-5 w-36 max-w-full bg-[#e6e9df]" />
                  <Skeleton className="h-3 w-12 bg-[#e6e9df]" />
                </div>
                <Skeleton className="h-4 w-12 bg-[#e6e9df]" />
              </div>
            ))}
          </div>
          <Skeleton className="h-64 w-full rounded-sm bg-[#e6e9df]" />
        </div>
      </div>
    );
  }

  if (cartProducts.length === 0) {
    return (
      <div className="page-wrap flex min-h-[52vh] flex-col items-center justify-center py-16 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-[#ecece4] text-[#617565]">
          <ShoppingBagIcon />
        </div>
        <p className="mt-6 text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
          YOUR FORMA BAG
        </p>
        <h1 className="font-display mt-3 text-4xl tracking-[-0.05em] text-[#2f3d33]">
          Nothing here just yet.
        </h1>
        <p className="mt-3 max-w-sm text-sm leading-6 text-[#777a71]">
          Good things are waiting to be found. Take a look around the
          collection.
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
      <Link
        href="/products"
        className="inline-flex items-center gap-2 text-xs text-[#777a71] hover:text-[#2f493e]"
      >
        <ArrowLeft size={14} /> Continue shopping
      </Link>
      <div className="mt-5 border-b border-[#e2e1d9] pb-7">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
          YOUR FORMA BAG
        </p>
        <h1 className="font-display mt-2 text-5xl tracking-[-0.06em] text-[#2f3d33]">
          Good choices.
        </h1>
        <p className="mt-3 text-sm text-[#777a71]">
          {cartProducts.reduce((count, item) => count + item.quantity, 0)}{" "}
          thoughtfully chosen{" "}
          {cartProducts.reduce((count, item) => count + item.quantity, 0) === 1
            ? "piece"
            : "pieces"}
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px] lg:gap-12">
        <div className="space-y-3">
          {cartProducts.map(({ product, quantity }) => (
            <article
              key={product.id}
              className="grid grid-cols-[84px_minmax(0,1fr)_auto] gap-4 rounded-sm border border-[#e2e1d9] bg-[#fffefa] p-3 sm:grid-cols-[120px_minmax(0,1fr)_auto] sm:gap-5 sm:p-4"
            >
              <Link
                href={`/products/${product.slug}`}
                className="relative aspect-[4/5] overflow-hidden rounded-sm"
                style={{ backgroundColor: product.color }}
              >
                <ProductImage
                  src={product.images[0]}
                  fallbackSrc={product.fallbackImage ?? "/images/arc-lamp.svg"}
                  alt={product.name}
                  sizes="120px"
                  className="object-cover"
                />
              </Link>
                <div className="flex min-w-0 flex-col items-start py-1">
                <p className="text-[9px] uppercase tracking-[0.16em] text-[#909389]">
                  {product.category}
                </p>
                <Link
                  href={`/products/${product.slug}`}
                    className="font-display mt-1 text-lg text-[#303830] hover:text-[#667d6c] sm:text-xl"
                >
                  {product.name}
                </Link>
                <p className="mt-2 text-xs text-[#62675f]">
                  {formatPrice(product.price)}
                </p>
                <div className="mt-auto flex items-center rounded-full border border-[#deded6]">
                  <button
                    type="button"
                    aria-label={`Decrease ${product.name} quantity`}
                    onClick={() =>
                      quantity === 1
                        ? setPendingRemoval(product)
                        : dispatch(
                            setQuantity({
                              productId: product.id,
                              quantity: quantity - 1,
                            }),
                          )
                    }
                    className="flex size-8 items-center justify-center text-[#6b7168] hover:text-[#2f493e]"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="w-6 text-center text-xs">{quantity}</span>
                  <button
                    type="button"
                    aria-label={`Increase ${product.name} quantity`}
                    disabled={quantity >= product.stock}
                    onClick={() =>
                      dispatch(
                        setQuantity({
                          productId: product.id,
                          quantity: quantity + 1,
                        }),
                      )
                    }
                    className="flex size-8 items-center justify-center text-[#6b7168] hover:text-[#2f493e] disabled:opacity-40"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-end justify-between py-1">
                <p className="whitespace-nowrap text-sm text-[#414a42]">
                  {formatPrice(product.price * quantity)}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${product.name} from bag`}
                  onClick={() => setPendingRemoval(product)}
                  className="text-[#95988f] hover:bg-[#f8efec] hover:text-[#9b554b]"
                >
                  <Trash2 size={16} />
                </Button>
              </div>
            </article>
          ))}
        </div>

        <aside className="h-fit rounded-sm border border-[#e2e1d9] bg-[#f1f0eb] p-5 sm:p-6 lg:sticky lg:top-28">
          <p className="text-[9px] font-semibold tracking-[0.18em] text-[#89917f]">
            YOUR ORDER
          </p>
          <h2 className="font-display mt-2 text-2xl tracking-[-0.03em] text-[#354238]">
            A quick look
          </h2>
          <div className="mt-5 flex justify-between border-b border-[#dcdcd3] pb-4 text-sm">
            <span className="text-[#777a71]">Subtotal</span>
            <span className="font-medium text-[#3d473e]">
              {formatPrice(subtotal)}
            </span>
          </div>
          <div className="flex justify-between border-b border-[#dcdcd3] py-4 text-sm">
            <span className="text-[#777a71]">Shipping</span>
            <span className="text-xs text-[#777a71]">
              Calculated at checkout
            </span>
          </div>
          <p className="mt-4 text-[11px] leading-5 text-[#83867e]">
            The final total and delivery options are confirmed by the store at
            checkout.
          </p>
          <Link
            href="/checkout"
            className={buttonVariants({
              className:
                "mt-6 h-12 w-full rounded-sm bg-[#2f493e] text-xs hover:bg-[#24392f]",
            })}
          >
            Continue to checkout <ArrowRight size={15} />
          </Link>
          <p className="mt-3 text-center text-[10px] leading-5 text-[#92958b]">
            You&apos;ll sign in before placing your order.
          </p>
        </aside>
      </div>

      {recommendedProducts.length > 0 && (
        <section className="mt-16 border-t border-[#e2e1d9] pt-10 md:mt-20">
          <div className="mb-7">
            <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
              A FEW MORE THINGS
            </p>
            <h2 className="font-display mt-2 text-4xl tracking-[-0.05em] text-[#2f3d33]">
              Complete your bag.
            </h2>
          </div>
          <ProductGrid products={recommendedProducts} />
        </section>
      )}

      <AlertDialog
        open={pendingRemoval !== null}
        onOpenChange={(open) => {
          if (!open) setPendingRemoval(null);
        }}
      >
        <AlertDialogContent className="rounded-sm border border-[#e5e3db] bg-[#fffefa]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl tracking-tight text-[#2f3d33]">
              Remove this piece?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-6 text-[#777a71]">
              {pendingRemoval &&
                `Are you sure you want to remove ${pendingRemoval.name} from your bag?`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-[#e5e3db] bg-[#f7f6f2]">
            <AlertDialogCancel
              onClick={() => setPendingRemoval(null)}
              className="rounded-sm"
            >
              Keep it
            </AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                if (pendingRemoval) dispatch(removeItem(pendingRemoval.id));
                setPendingRemoval(null);
              }}
              className="rounded-sm"
            >
              Remove piece
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ShoppingBagIcon() {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
    >
      <path d="M5 8h14l1 13H4L5 8Z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
