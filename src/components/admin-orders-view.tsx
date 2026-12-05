"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Check, CircleAlert, ClipboardList, LoaderCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import {
  ADMIN_SETTABLE_STATUSES,
  ORDER_STATUS_CONFIG,
  type OrderRecord,
  type OrderStatus,
} from "@/lib/orders";
import { CancelOrderButton } from "@/components/cancel-order-button";
import { OrderCard } from "@/components/order-card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSelector } from "@/store/hooks";

type AdminOrdersState =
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

function AdminOrderControls({
  order,
  accessToken,
  onOrderUpdated,
}: {
  order: OrderRecord;
  accessToken: string | null;
  onOrderUpdated: (updated: OrderRecord) => void;
}) {
  const [draft, setDraft] = useState<{
    baseStatus: OrderStatus;
    value: OrderStatus;
  } | null>(null);
  const [updating, setUpdating] = useState(false);

  const selectedStatus =
    draft && draft.baseStatus === order.status ? draft.value : order.status;

  async function saveStatus() {
    if (!accessToken || updating || selectedStatus === order.status) return;
    setUpdating(true);
    try {
      const result = await apiRequest<{ order: OrderRecord }>(
        `/admin/orders/${encodeURIComponent(order.id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: selectedStatus }),
        },
        accessToken,
      );
      setDraft(null);
      onOrderUpdated(result.order);
      toast.success(
        `Order #${order.id.slice(0, 8).toUpperCase()} marked ${ORDER_STATUS_CONFIG[result.order.status].label}.`,
      );
    } catch (error) {
      setDraft(null);
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update order status.",
      );
    } finally {
      setUpdating(false);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <label
          htmlFor={`order-status-${order.id}`}
          className="text-[11px] font-medium text-[#777a71]"
        >
          Status:
        </label>
        {order.status === "CANCELLED" ? (
          <span className="rounded-lg border border-[#e9d4cf] bg-[#fbf2ef] px-3 py-1.5 text-xs text-[#9b5146]">
            Cancelled (locked)
          </span>
        ) : (
          <>
            <select
              id={`order-status-${order.id}`}
              value={selectedStatus}
              disabled={updating}
              onChange={(event) =>
                setDraft({
                  baseStatus: order.status,
                  value: event.target.value as OrderStatus,
                })
              }
              className="h-8 rounded-lg border border-[#d9dbd2] bg-white px-2.5 text-xs text-[#2f3d33] outline-none transition focus:border-[#566b59]"
            >
              {ADMIN_SETTABLE_STATUSES.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {ORDER_STATUS_CONFIG[statusOption].label}
                </option>
              ))}
            </select>
            <Button
              type="button"
              size="sm"
              disabled={updating || selectedStatus === order.status}
              onClick={() => void saveStatus()}
              className="h-8 rounded-lg px-3 text-xs"
            >
              {updating ? (
                <>
                  <LoaderCircle className="animate-spin" size={13} />
                  Saving
                </>
              ) : (
                <>
                  <Check size={13} />
                  Update status
                </>
              )}
            </Button>
          </>
        )}
      </div>

      <CancelOrderButton
        orderId={order.id}
        status={order.status}
        accessToken={accessToken}
        onCancelled={onOrderUpdated}
        compact
      />
    </>
  );
}

export function AdminOrdersView() {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const userId = useAppSelector((state) => state.auth.user?.id);
  const accessTokenRef = useRef(accessToken);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const [state, setState] = useState<AdminOrdersState>({ status: "loading" });
  const [filter, setFilter] = useState<"ALL" | OrderStatus>("ALL");

  const loadOrders = useCallback(async () => {
    const token = accessTokenRef.current;
    if (!token) return;
    setState({ status: "loading" });
    try {
      const data = await apiRequest<{ orders: OrderRecord[] }>(
        "/admin/orders",
        {},
        token,
      );
      setState({ status: "ready", orders: data.orders ?? [] });
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error ? error.message : "Could not load orders.",
      });
    }
  }, []);

  useEffect(() => {
    if (!userId || !accessTokenRef.current) return;
    let active = true;
    const token = accessTokenRef.current;

    apiRequest<{ orders: OrderRecord[] }>("/admin/orders", {}, token)
      .then((data) => {
        if (active) setState({ status: "ready", orders: data.orders ?? [] });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error ? error.message : "Could not load orders.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const handleOrderUpdated = useCallback((updated: OrderRecord) => {
    setState((current) => {
      if (current.status !== "ready") return current;
      return {
        status: "ready",
        orders: current.orders.map((order) =>
          order.id === updated.id ? updated : order,
        ),
      };
    });
  }, []);

  const filteredOrders = useMemo(() => {
    if (state.status !== "ready") return [];
    if (filter === "ALL") return state.orders;
    return state.orders.filter((order) => order.status === filter);
  }, [filter, state]);

  if (state.status === "loading") {
    return (
      <div aria-busy="true" aria-label="Loading admin orders" className="space-y-4">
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
            <Skeleton className="h-9 w-32 rounded-lg bg-[#e6e9df]" />
          </div>
        ))}
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="rounded-xl border border-[#e9d4cf] bg-[#fbf2ef] p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-[#8f4e45]">
          <CircleAlert size={16} /> Could not load customer orders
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
      <div className="rounded-xl border border-dashed border-[#d6d7ce] bg-[#fffefa] px-6 py-14 text-center">
        <ClipboardList className="mx-auto text-[#89917f]" size={26} strokeWidth={1.5} />
        <h3 className="font-display mt-3 text-2xl text-[#344238]">
          No orders to show.
        </h3>
        <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#777a71]">
          New customer orders will appear here as soon as they are placed.
        </p>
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
            Try selecting another filter to manage other orders.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              showCustomer
              footerActions={
                <AdminOrderControls
                  order={order}
                  accessToken={accessToken}
                  onOrderUpdated={handleOrderUpdated}
                />
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
