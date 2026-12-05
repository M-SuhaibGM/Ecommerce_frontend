import { ORDER_STATUS_CONFIG, type OrderStatus } from "@/lib/orders";

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const config = ORDER_STATUS_CONFIG[status] ?? ORDER_STATUS_CONFIG.PENDING;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide ${config.badgeClass}`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${config.dotClass}`}
      />
      {config.label}
    </span>
  );
}
