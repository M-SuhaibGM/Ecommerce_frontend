"use client";

import { useMemo, useSyncExternalStore } from "react";

export const wishlistStorageKey = "forma-wishlist";
export const wishlistChangeEvent = "forma-wishlist-change";

export function readWishlist(): string[] {
  const saved = window.localStorage.getItem(wishlistStorageKey);
  if (!saved) return [];

  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed)) {
    throw new Error("Saved wishlist data is not a list.");
  }

  return parsed.filter((productId): productId is string =>
    typeof productId === "string",
  );
}

function getWishlistSnapshot(): string {
  try {
    return window.localStorage.getItem(wishlistStorageKey) ?? "[]";
  } catch (error) {
    console.error("Could not restore the saved wishlist.", error);
    return "[]";
  }
}

function subscribeToWishlist(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(wishlistChangeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(wishlistChangeEvent, onChange);
  };
}

export function useWishlist() {
  const snapshot = useSyncExternalStore(
    subscribeToWishlist,
    getWishlistSnapshot,
    () => "[]",
  );

  return useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(snapshot);
      if (!Array.isArray(parsed)) {
        throw new Error("Saved wishlist data is not a list.");
      }

      return parsed.filter(
        (productId): productId is string => typeof productId === "string",
      );
    } catch (error) {
      console.error("Could not restore the saved wishlist.", error);
      return [];
    }
  }, [snapshot]);
}
