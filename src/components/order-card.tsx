"use client";

import Link from "next/link";
import { ArrowUpRight, Clock, Package, UserRound } from "lucide-react";
import { ProductImage } from "@/components/product-image";
import { OrderStatusBadge } from "@/components/order-status-badge";
import {
  formatOrderCurrency,
  formatOrderDateTime,
  formatOrderReference,
  formatOrderTitle,
  resolveOrderItemMedia,
  type OrderRecord,
} from "@/lib/orders";

export function OrderCard({
  order,
  showCustomer = false,
  footerActions,
}: {
  order: OrderRecord;
  showCustomer?: boolean;
  footerActions?: React.ReactNode;
}) {
  const leadItem = order.items[0];
  const media = leadItem
    ? resolveOrderItemMedia(leadItem)
    : { src: "/images/still-life-vase.svg", fallbackSrc: "/images/still-life-vase.svg" };
  const title = formatOrderTitle(order.items, order.id);
  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  const shippingAmount = Number(order.shippingFee);

  return (
    <article className="group rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-5 transition duration-200 hover:border-[#c8cabf] hover:shadow-[0_12px_32px_-24px_rgba(47,73,62,0.32)] sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-1 gap-4 sm:gap-5">
          <Link
            href={`/orders/${encodeURIComponent(order.id)}`}
            className="relative size-20 shrink-0 overflow-hidden rounded-lg border border-[#e6e5dc] bg-[#f3f1ea] sm:size-24"
          >
            <ProductImage
              src={media.src}
              fallbackSrc={media.fallbackSrc}
              alt={leadItem?.productName ?? "Ordered product"}
              sizes="96px"
              className="object-cover transition duration-300 group-hover:scale-[1.03]"
            />
            {order.items.length > 1 && (
              <span className="absolute bottom-1.5 right-1.5 rounded-full bg-[#2f3d33]/85 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                +{order.items.length - 1}
              </span>
            )}
          </Link>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <OrderStatusBadge status={order.status} />
              <span className="font-mono text-[11px] text-[#89917f]">
                {formatOrderReference(order.id)}
              </span>
            </div>

            <h2 className="font-display mt-2 truncate text-xl tracking-[-0.03em] text-[#2f3d33] sm:text-2xl">
              <Link
                href={`/orders/${encodeURIComponent(order.id)}`}
                className="transition hover:text-[#4d6857]"
              >
                {title}
              </Link>
            </h2>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#777a71]">
              <span className="inline-flex items-center gap-1.5">
                <Clock size={13} className="text-[#89917f]" />
                {formatOrderDateTime(order.createdAt)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Package size={13} className="text-[#89917f]" />
                {totalQuantity} {totalQuantity === 1 ? "item" : "items"}
              </span>
              {showCustomer && order.user && (
                <span className="inline-flex items-center gap-1.5 text-[#555d54]">
                  <UserRound size={13} className="text-[#89917f]" />
                  {order.user.name} ({order.user.email})
                </span>
              )}
            </div>

            {order.items.length > 0 && (
              <p className="mt-2.5 truncate text-xs text-[#85887f]">
                {order.items
                  .map((item) => `${item.productName} × ${item.quantity}`)
                  .join(" · ")}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 flex-row items-center justify-between border-t border-[#efeee8] pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
          <div className="sm:text-right">
            <p className="text-[10px] font-semibold tracking-[0.16em] text-[#89917f]">
              TOTAL
            </p>
            <p className="mt-0.5 text-lg font-semibold tracking-tight text-[#2f3d33]">
              {formatOrderCurrency(order.total)}
            </p>
            <p className="text-[11px] text-[#85887f]">
              {shippingAmount === 0
                ? "Free shipping"
                : `Includes ${formatOrderCurrency(shippingAmount)} shipping`}
            </p>
          </div>

          <Link
            href={`/orders/${encodeURIComponent(order.id)}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#d9dbd2] bg-[#f7f6f2] px-3.5 py-2 text-xs font-medium text-[#2f493e] transition hover:border-[#bac4b8] hover:bg-[#ecece4] sm:mt-4"
          >
            View order <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>

      {footerActions && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#efeee8] pt-4">
          {footerActions}
        </div>
      )}
    </article>
  );
}
