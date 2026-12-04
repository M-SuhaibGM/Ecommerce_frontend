"use client";

import { Heart } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/lib/products";
import {
  readWishlist,
  wishlistChangeEvent,
  wishlistStorageKey,
  useWishlist,
} from "@/lib/wishlist";

export function WishlistButton({ product }: { product: Product }) {
  const saved = useWishlist().includes(product.id);

  function toggleWishlist() {
    try {
      const wishlist = readWishlist();
      const isSaved = wishlist.includes(product.id);
      const nextWishlist = isSaved
        ? wishlist.filter((productId) => productId !== product.id)
        : [...wishlist, product.id];

      window.localStorage.setItem(wishlistStorageKey, JSON.stringify(nextWishlist));
      window.dispatchEvent(new Event(wishlistChangeEvent));

      if (!isSaved) toast.success("Added to wishlist");
    } catch (error) {
      console.error("Could not save the wishlist in this browser.", error);
    }
  }

  return (
    <button
      type="button"
      onClick={toggleWishlist}
      aria-label={`${saved ? "Remove from" : "Add to"} wishlist: ${product.name}`}
      aria-pressed={saved}
      className="absolute right-3 top-3 z-10 inline-flex size-9 items-center justify-center rounded-full bg-[#f8f6f0]/95 text-[#34493e] shadow-sm transition hover:bg-white"
    >
      <Heart size={16} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}
