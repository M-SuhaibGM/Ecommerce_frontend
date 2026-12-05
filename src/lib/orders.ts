import { products } from "./products";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type OrderItemRecord = {
  id?: string;
  productId?: string;
  productName: string;
  unitPrice: string | number;
  quantity: number;
  product?: {
    slug?: string | null;
    images?: string[] | null;
  } | null;
};

export type OrderRecord = {
  id: string;
  status: OrderStatus;
  subtotal: string | number;
  shippingFee: string | number;
  total: string | number;
  createdAt: string;
  updatedAt?: string;
  shippingName?: string;
  shippingPhone?: string;
  shippingLine1?: string;
  shippingLine2?: string | null;
  shippingCity?: string;
  shippingState?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  user?: {
    id: string;
    name: string;
    email: string;
  } | null;
  items: OrderItemRecord[];
};

export const ORDER_STATUS_CONFIG: Record<
  OrderStatus,
  {
    label: string;
    badgeClass: string;
    dotClass: string;
  }
> = {
  PENDING: {
    label: "Pending",
    badgeClass: "border-[#e6d5b2] bg-[#fbf5e8] text-[#8a601b]",
    dotClass: "bg-[#c18a3d]",
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "border-[#c7d9cc] bg-[#eaf2ec] text-[#2f5a43]",
    dotClass: "bg-[#4f7c5e]",
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "border-[#c8d8e6] bg-[#edf3f8] text-[#2f4f6b]",
    dotClass: "bg-[#4b779e]",
  },
  DELIVERED: {
    label: "Completed",
    badgeClass: "border-[#c8d0c0] bg-[#e6e9df] text-[#2f493e]",
    dotClass: "bg-[#2f493e]",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "border-[#e9d4cf] bg-[#fbf2ef] text-[#9b5146]",
    dotClass: "bg-[#b65b4e]",
  },
};

export const ADMIN_SETTABLE_STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
];

export function canCancelOrder(status: OrderStatus): boolean {
  return status === "PENDING" || status === "CONFIRMED";
}

export function isShippedOrCompleted(status: OrderStatus): boolean {
  return status === "SHIPPED" || status === "DELIVERED";
}

export function formatOrderTitle(
  items: OrderItemRecord[],
  orderId: string,
): string {
  if (!items || items.length === 0) {
    return `Order #${orderId.slice(0, 8).toUpperCase()}`;
  }
  if (items.length === 1) {
    return items[0].productName;
  }
  if (items.length === 2) {
    return `${items[0].productName} & ${items[1].productName}`;
  }
  return `${items[0].productName} + ${items.length - 1} more items`;
}

export function formatOrderReference(orderId: string): string {
  return `#${orderId.slice(0, 8).toUpperCase()}`;
}

export function formatOrderDateTime(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsed);
}

export function formatOrderCurrency(value: string | number): string {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return "$0";
  const hasDecimals = Math.round(numeric * 100) % 100 !== 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(numeric);
}

export function resolveOrderItemMedia(item: OrderItemRecord): {
  src: string;
  fallbackSrc: string;
} {
  const catalogMatch = products.find(
    (entry) =>
      (item.productId && entry.id === item.productId) ||
      (item.product?.slug && entry.slug === item.product.slug) ||
      entry.name.toLowerCase() === item.productName.toLowerCase(),
  );

  const fallbackSrc =
    catalogMatch?.fallbackImage ?? "/images/still-life-vase.svg";
  const remoteSrc =
    item.product?.images?.find((url) => typeof url === "string" && url.trim()) ??
    catalogMatch?.images[0] ??
    fallbackSrc;

  return { src: remoteSrc, fallbackSrc };
}
