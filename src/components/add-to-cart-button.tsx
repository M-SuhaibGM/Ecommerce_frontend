"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Product } from "@/lib/products";
import { formatPrice } from "@/lib/products";
import { useIsClient } from "@/lib/use-is-client";
import { addItem } from "@/store/cart-slice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toast } from "sonner";

export function AddToCartButton({
  product,
  className,
  showQuantitySelector = false,
}: {
  product: Product;
  className?: string;
  showQuantitySelector?: boolean;
}) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const currentQuantity = useAppSelector(
    (state) =>
      state.cart.items.find((item) => item.productId === product.id)?.quantity ??
      0,
  );
  const cartHydrated = useAppSelector((state) => state.cart.hydrated);
  const hasMounted = useIsClient();
  const cartReady = hasMounted && cartHydrated;
  const [quantity, setQuantity] = useState(1);
  const availableQuantity = Math.max(
    product.stock - (cartReady ? currentQuantity : 0),
    0,
  );
  const soldOut = availableQuantity === 0;

  function addToCart() {
    if (!cartReady || soldOut) return;

    const quantityToAdd = Math.min(quantity, availableQuantity);
    dispatch(addItem({ productId: product.id, quantity: quantityToAdd }));
    toast.success(`${product.name} added to your bag`, {
      description: `${quantityToAdd} ${
        quantityToAdd === 1 ? "item" : "items"
      } · ${formatPrice(product.price * quantityToAdd)}`,
      action: {
        label: "View bag",
        onClick: () => router.push("/cart"),
      },
    });
    setQuantity(1);
  }

  return (
    <div className="w-full">
      {showQuantitySelector && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#3d493f]">Quantity</p>
            <p className="mt-1 text-[10px] text-[#85887f]">
              {soldOut
                ? "Currently unavailable"
                : `${availableQuantity} available`}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Decrease ${product.name} quantity`}
              disabled={!cartReady || soldOut || quantity <= 1}
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              className="size-10 rounded-full border-[#d9dbd2] bg-transparent"
            >
              <Minus />
            </Button>
            <Input
              type="number"
              min={1}
              max={Math.max(availableQuantity, 1)}
              value={quantity}
              aria-label={`${product.name} quantity`}
              disabled={!cartReady || soldOut}
              onChange={(event) => {
                const nextQuantity = Number.parseInt(
                  event.currentTarget.value,
                  10,
                );
                if (Number.isNaN(nextQuantity)) return;
                setQuantity(
                  Math.min(Math.max(nextQuantity, 1), availableQuantity),
                );
              }}
              className="h-10 w-16 rounded-full border-[#d9dbd2] bg-transparent text-center tabular-nums"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label={`Increase ${product.name} quantity`}
              disabled={
                !cartReady || soldOut || quantity >= availableQuantity
              }
              onClick={() =>
                setQuantity((value) =>
                  Math.min(availableQuantity, value + 1),
                )
              }
              className="size-10 rounded-full border-[#d9dbd2] bg-transparent"
            >
              <Plus />
            </Button>
          </div>
        </div>
      )}
      <Button
        type="button"
        onClick={addToCart}
        disabled={!cartReady || soldOut}
        className={className}
      >
        {soldOut ? (
          "Out of stock"
        ) : (
          <>
            <ShoppingBag />
            Add {quantity > 1 ? `${quantity} to bag` : "to bag"}
          </>
        )}
      </Button>
    </div>
  );
}
