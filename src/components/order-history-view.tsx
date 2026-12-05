"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CircleAlert, RefreshCw, ShoppingBag } from "lucide-react";
import { apiRequest } from "@/lib/api";
import {
  ORDER_STATUS_CONFIG,
  type OrderRecord,
  type OrderStatus,
} from "@/lib/orders";
import { OrderCard } from "@/components/order-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSelector } from "@/store/hooks";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; orders: OrderRecord[] };

const FILTER_OPTIONS: readonly ("ALL" | OrderStatus)[] = [
  "ALL",
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function OrderHistoryView() {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const userId = useAppSelector((state) => state.auth.user?.id);
  const accessTokenRef = useRef(accessToken);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [filter, setFilter] = useState<"ALL" | OrderStatus>("ALL");

  const loadOrders = useCallback(async () => {
    const token = accessTokenRef.current;
    if (!token) return;
    setState({ status: "loading" });
    try {
      const data = await apiRequest<{ orders: OrderRecord[] }>(
        "/orders",
        {},
        token,
      );
      setState({ status: "ready", orders: data.orders ?? [] });
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error ? error.message : "Could not load your orders.",
      });
    }
  }, []);

  useEffect(() => {
    if (!userId || !accessTokenRef.current) return;
    let active = true;
    const token = accessTokenRef.current;

    apiRequest<{ orders: OrderRecord[] }>("/orders", {}, token)
      .then((data) => {
        if (active) setState({ status: "ready", orders: data.orders ?? [] });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not load your orders.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const filteredOrders = useMemo(() => {
    if (state.status !== "ready") return [];
    if (filter === "ALL") return state.orders;
    return state.orders.filter((order) => order.status === filter);
  }, [filter, state]);

  if (state.status === "loading") {
    return (
      <div
        aria-busy="true"
        aria-label="Loading orders"
        className="space-y-4"
      >
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-4 rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-6 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex flex-1 gap-4">
              <Skeleton className="size-24 shrink-0 rounded-lg bg-[#e6e9df]" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-5 w-24 rounded-full bg-[#e6e9df]" />
                <Skeleton className="h-6 w-2/3 bg-[#e6e9df]" />
                <Skeleton className="h-3.5 w-1/2 bg-[#e6e9df]" />
              </div>
            </div>
            <Skeleton className="h-9 w-28 rounded-lg bg-[#e6e9df]" />
          </div>
        ))}
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="rounded-xl border border-[#e9d4cf] bg-[#fbf2ef] p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-[#8f4e45]">
          <CircleAlert size={16} /> Could not load order history
        </div>
        <p role="alert" className="mt-2 text-xs leading-5 text-[#9b625a]">
          {state.message}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadOrders()}
          className="mt-4 rounded-lg border-[#dfc1ba] bg-white text-xs text-[#8f4e45] hover:bg-[#fdf8f6]"
        >
          <RefreshCw size={13} /> Try again
        </Button>
      </div>
    );
  }

  if (state.orders.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#d6d7ce] bg-[#fffefa] px-6 py-16 text-center">
        <ShoppingBag className="mx-auto text-[#89917f]" size={28} strokeWidth={1.5} />
        <h2 className="font-display mt-4 text-3xl text-[#344238]">
          No orders yet.
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#777a71]">
          Once you place your first order, we&apos;ll keep its items, status, and
          timeline right here.
        </p>
        <Link
          href="/products"
          className={buttonVariants({ className: "mt-6 h-11 rounded-sm px-6 text-xs" })}
        >
          Explore the collection
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        {FILTER_OPTIONS.map((option) => {
          const count =
            option === "ALL"
              ? state.orders.length
              : state.orders.filter((order) => order.status === option).length;
          const active = filter === option;
          const label =
            option === "ALL" ? "All orders" : ORDER_STATUS_CONFIG[option].label;

          return (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs transition ${
                active
                  ? "border-[#2f493e] bg-[#2f493e] font-medium text-white"
                  : "border-[#dfdfd6] bg-[#fffefa] text-[#5d625a] hover:border-[#bac4b8] hover:text-[#2f3d33]"
              }`}
            >
              {label}
              <span
                className={`text-[10px] ${
                  active ? "text-white/75" : "text-[#89917f]"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {filteredOrders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d6d7ce] bg-[#fffefa] px-6 py-12 text-center">
          <p className="font-display text-2xl text-[#344238]">
            No {ORDER_STATUS_CONFIG[filter as OrderStatus]?.label.toLowerCase()}{" "}
            orders
          </p>
          <p className="mt-2 text-xs text-[#777a71]">
            Try selecting another filter to view your other orders.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
