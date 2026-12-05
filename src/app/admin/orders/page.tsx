import { AdminOrdersView } from "@/components/admin-orders-view";

export default function AdminOrdersPage() {
  return (
    <section>
      <div className="mb-6">
        <h2 className="font-display text-3xl tracking-[-0.04em] text-[#344238]">
          Orders
        </h2>
        <p className="mt-2 max-w-lg text-xs leading-5 text-[#85887f]">
          Review customer orders, update fulfillment status, or cancel pending
          and confirmed orders.
        </p>
      </div>
      <AdminOrdersView />
    </section>
  );
}
