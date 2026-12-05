"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { ApiError, refreshSession } from "@/lib/api";
import {
  setAnonymous,
  setAuthError,
  setSession,
  startAuthBootstrap,
} from "@/store/auth-slice";
import { isProduct } from "@/lib/products";
import { hydrateCart, type PersistedCartLine } from "@/store/cart-slice";
import { store } from "@/store";
import { GlobalLoading } from "@/components/global-loading";
import { Toaster } from "@/components/ui/sonner";

function readCart(): PersistedCartLine[] {
  const saved = window.localStorage.getItem("forma-cart");
  if (!saved) return [];

  const parsed: unknown = JSON.parse(saved);
  if (!Array.isArray(parsed)) {
    throw new Error("Saved cart data is not a list.");
  }

  return parsed.filter(
    (line): line is PersistedCartLine =>
      typeof line === "object" &&
      line !== null &&
      "productId" in line &&
      typeof line.productId === "string" &&
      "quantity" in line &&
      typeof line.quantity === "number" &&
      Number.isInteger(line.quantity) &&
      line.quantity > 0 &&
      (!("product" in line) ||
        line.product === undefined ||
        isProduct(line.product)),
  );
}

function StoreBootstrap() {
  useEffect(() => {
    try {
      const items = readCart();
      store.dispatch(hydrateCart(items));
      window.localStorage.setItem(
        "forma-cart",
        JSON.stringify(store.getState().cart.items),
      );
    } catch (error) {
      console.error("Could not restore the saved cart.", error);
      window.localStorage.removeItem("forma-cart");
      store.dispatch(hydrateCart([]));
    }

    let previousItems = store.getState().cart.items;
    const unsubscribe = store.subscribe(() => {
      const items = store.getState().cart.items;
      if (items === previousItems) return;
      previousItems = items;
      try {
        window.localStorage.setItem("forma-cart", JSON.stringify(items));
      } catch (error) {
        console.error("Could not save the cart in this browser.", error);
      }
    });

    let active = true;
    if (window.location.pathname === "/auth/callback") {
      return () => {
        active = false;
        unsubscribe();
      };
    }

    store.dispatch(startAuthBootstrap());
    refreshSession()
      .then((session) => {
        if (!active || store.getState().auth.status === "authenticated") return;
        store.dispatch(setSession(session));
      })
      .catch((error: unknown) => {
        if (!active || store.getState().auth.status === "authenticated") return;
        if (error instanceof ApiError && error.status === 401) {
          store.dispatch(setAnonymous());
          return;
        }
        store.dispatch(
          setAuthError(
            error instanceof Error ? error.message : "Could not restore your session.",
          ),
        );
      });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={store}>
      <StoreBootstrap />
      <GlobalLoading />
      {children}
      <Toaster closeButton position="bottom-right" richColors theme="light" />
    </Provider>
  );
}
