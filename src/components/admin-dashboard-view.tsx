"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircleAlert,
  ClipboardList,
  Clock,
  DollarSign,
  Plus,
  RefreshCw,
  Tags,
  UsersRound,
} from "lucide-react";
import { apiRequest } from "@/lib/api";
import {
  ORDER_STATUS_CONFIG,
  formatOrderCurrency,
  formatOrderDateTime,
  formatOrderTitle,
  resolveOrderItemMedia,
  type OrderRecord,
  type OrderStatus,
} from "@/lib/orders";
import { OrderStatusBadge } from "@/components/order-status-badge";
import { ProductImage } from "@/components/product-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSelector } from "@/store/hooks";

type DashboardData = {
  stats: {
    orders: number;
    pendingOrders: number;
    customers: number;
    products: number;
    activeProducts: number;
    lowStockProducts: number;
    categories: number;
    revenue: string;
  };
  ordersByStatus: Record<OrderStatus, number>;
  recentOrders: OrderRecord[];
  lowStockItems: Array<{
    id: string;
    name: string;
    sku: string;
    stock: number;
    price: string | number;
    images: string[];
    isActive: boolean;
  }>;
};

type DashboardState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; data: DashboardData };

const STATUS_KEYS: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export function AdminDashboardView() {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const userId = useAppSelector((state) => state.auth.user?.id);
  const accessTokenRef = useRef(accessToken);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const [state, setState] = useState<DashboardState>({ status: "loading" });

  const loadDashboard = useCallback(async () => {
    const token = accessTokenRef.current;
    if (!token) return;
    setState({ status: "loading" });
    try {
      const data = await apiRequest<DashboardData>("/admin/dashboard", {}, token);
      setState({ status: "ready", data });
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error ? error.message : "Could not load dashboard.",
      });
    }
  }, []);

  useEffect(() => {
    if (!userId || !accessTokenRef.current) return;
    let active = true;
    const token = accessTokenRef.current;

    apiRequest<DashboardData>("/admin/dashboard", {}, token)
      .then((data) => {
        if (active) setState({ status: "ready", data });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not load dashboard.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  if (state.status === "loading") {
    return (
      <div aria-busy="true" aria-label="Loading dashboard" className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-32 rounded-xl bg-[#e6e9df]" />
          ))}
        </div>
        <Skeleton className="h-28 rounded-xl bg-[#e6e9df]" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 rounded-xl bg-[#e6e9df]" />
          <Skeleton className="h-72 rounded-xl bg-[#e6e9df]" />
        </div>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="rounded-xl border border-[#e9d4cf] bg-[#fbf2ef] p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-[#8f4e45]">
          <CircleAlert size={16} /> Could not load dashboard metrics
        </div>
        <p role="alert" className="mt-2 text-xs leading-5 text-[#9b625a]">
          {state.message}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadDashboard()}
          className="mt-4 rounded-lg border-[#dfc1ba] bg-white text-xs text-[#8f4e45] hover:bg-[#fdf8f6]"
        >
          <RefreshCw size={13} /> Try again
        </Button>
      </div>
    );
  }

  const { stats, ordersByStatus, recentOrders, lowStockItems } = state.data;

  const kpis = [
    {
      label: "NET REVENUE",
      value: formatOrderCurrency(stats.revenue),
      hint: "Excludes cancelled orders",
      icon: DollarSign,
      href: "/admin/orders",
    },
    {
      label: "ORDERS",
      value: String(stats.orders),
      hint:
        stats.pendingOrders > 0
          ? `${stats.pendingOrders} awaiting fulfillment`
          : "All caught up",
      icon: ClipboardList,
      href: "/admin/orders",
    },
    {
      label: "PRODUCTS",
      value: String(stats.products),
      hint: `${stats.activeProducts} visible · ${stats.categories} categories`,
      icon: Boxes,
      href: "/admin/products",
    },
    {
      label: "CUSTOMERS",
      value: String(stats.customers),
      hint: "Registered customer accounts",
      icon: UsersRound,
      href: "/admin/customers",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold tracking-[0.18em] text-[#89917f]">
            STORE OVERVIEW
          </p>
          <h2 className="font-display mt-2 text-3xl tracking-[-0.04em] text-[#344238]">
            Your store, thoughtfully managed.
          </h2>
          <p className="mt-1.5 text-xs leading-5 text-[#85887f]">
            Live revenue, fulfillment activity, inventory health, and quick actions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/products/new"
            className={buttonVariants({
              className: "h-9 rounded-lg px-3.5 text-xs",
            })}
          >
            <Plus size={14} /> New product
          </Link>
          <Link
            href="/admin/categories/new"
            className={buttonVariants({
              variant: "outline",
              className: "h-9 rounded-lg border-[#d9dbd2] bg-[#fffefa] px-3.5 text-xs",
            })}
          >
            <Tags size={14} /> New category
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, hint, icon: Icon, href }) => (
          <Link
            key={label}
            href={href}
            className="group rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-5 transition hover:border-[#bac4b8] hover:shadow-[0_12px_28px_-22px_rgba(47,73,62,0.3)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-semibold tracking-[0.16em] text-[#89917f]">
                {label}
              </span>
              <span className="flex size-8 items-center justify-center rounded-lg bg-[#eff2ec] text-[#2f493e]">
                <Icon size={15} />
              </span>
            </div>
            <p className="font-display mt-4 text-3xl tracking-[-0.04em] text-[#2f3d33]">
              {value}
            </p>
            <div className="mt-2 flex items-center justify-between text-[11px] text-[#777a71]">
              <span>{hint}</span>
              <ArrowRight
                size={13}
                className="text-[#96998f] transition group-hover:translate-x-0.5 group-hover:text-[#2f493e]"
              />
            </div>
          </Link>
        ))}
      </div>

      <section className="rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-[#89917f]">
              FULFILLMENT PIPELINE
            </p>
            <h3 className="font-display mt-1 text-xl text-[#2f3d33]">
              Orders by status
            </h3>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-medium text-[#2f493e] hover:underline"
          >
            Manage orders <ArrowUpRight size={13} />
          </Link>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {STATUS_KEYS.map((statusKey) => {
            const config = ORDER_STATUS_CONFIG[statusKey];
            const count = ordersByStatus[statusKey] ?? 0;
            return (
              <Link
                key={statusKey}
                href="/admin/orders"
                className="rounded-lg border border-[#ebeae2] bg-[#faf9f5] p-3.5 transition hover:border-[#c8cabf]"
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#5d625a]">
                  <span className={`size-2 rounded-full ${config.dotClass}`} />
                  {config.label}
                </div>
                <p className="font-display mt-2 text-2xl text-[#2f3d33]">
                  {count}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        <section className="rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#efeee8] pb-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#89917f]">
                RECENT ACTIVITY
              </p>
              <h3 className="font-display mt-1 text-xl text-[#2f3d33]">
                Latest orders
              </h3>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-medium text-[#566b59] hover:text-[#2f493e]"
            >
              View all
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#777a71]">
              No customer orders have been placed yet.
            </p>
          ) : (
            <div className="divide-y divide-[#efeee8]">
              {recentOrders.map((order) => {
                const leadItem = order.items[0];
                const media = leadItem
                  ? resolveOrderItemMedia(leadItem)
                  : {
                      src: "/images/still-life-vase.svg",
                      fallbackSrc: "/images/still-life-vase.svg",
                    };
                return (
                  <Link
                    key={order.id}
                    href={`/orders/${encodeURIComponent(order.id)}`}
                    className="flex items-center justify-between gap-3 py-3.5 transition hover:bg-[#faf9f5]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-lg border border-[#e6e5dc] bg-[#f3f1ea]">
                        <ProductImage
                          src={media.src}
                          fallbackSrc={media.fallbackSrc}
                          alt={leadItem?.productName ?? "Order"}
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#2f3d33]">
                          {formatOrderTitle(order.items, order.id)}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-[#777a71]">
                          {order.user && <span>{order.user.name}</span>}
                          <span className="inline-flex items-center gap-1">
                            <Clock size={11} />
                            {formatOrderDateTime(order.createdAt)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="text-sm font-semibold text-[#2f3d33]">
                        {formatOrderCurrency(order.total)}
                      </span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-5 sm:p-6">
          <div className="flex items-center justify-between border-b border-[#efeee8] pb-4">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.16em] text-[#89917f]">
                INVENTORY WATCH
              </p>
              <h3 className="font-display mt-1 text-xl text-[#2f3d33]">
                Low stock products
              </h3>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-medium text-[#566b59] hover:text-[#2f493e]"
            >
              All products
            </Link>
          </div>

          {lowStockItems.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#39463c]">
                Inventory looks healthy
              </p>
              <p className="mt-1 text-xs text-[#777a71]">
                Every product currently has more than 5 units in stock.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#efeee8]">
              {lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="relative size-11 shrink-0 overflow-hidden rounded-lg border border-[#e6e5dc] bg-[#f3f1ea]">
                      <ProductImage
                        src={item.images[0] || "/images/still-life-vase.svg"}
                        fallbackSrc="/images/still-life-vase.svg"
                        alt={item.name}
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#2f3d33]">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#85887f]">
                        {item.sku} · {formatOrderCurrency(item.price)}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                        item.stock === 0
                          ? "border-[#e9d4cf] bg-[#fbf2ef] text-[#9b5146]"
                          : "border-[#e6d5b2] bg-[#fbf5e8] text-[#8a601b]"
                      }`}
                    >
                      <AlertTriangle size={11} />
                      {item.stock === 0 ? "Out of stock" : `${item.stock} left`}
                    </span>
                    <Link
                      href={`/admin/products/${encodeURIComponent(item.id)}/edit`}
                      className="rounded-lg border border-[#d9dbd2] bg-[#f7f6f2] px-2.5 py-1 text-[11px] font-medium text-[#2f493e] hover:bg-[#ecece4]"
                    >
                      Edit
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
