import { AdminResourcePage } from "@/components/admin-resource-page";

export default function AdminOrdersPage() {
  return (
    <AdminResourcePage
      title="Orders"
      description="Review customer orders, items, and fulfillment details."
      endpoint="/admin/orders"
      emptyTitle="No orders to show."
      emptyDescription="New orders will appear here when the admin order endpoint is available."
    />
  );
}
