import { AdminResourcePage } from "@/components/admin-resource-page";

export default function AdminCustomersPage() {
  return (
    <AdminResourcePage
      title="Customers"
      description="A clear view of the people who make your store possible."
      endpoint="/admin/customers"
      emptyTitle="Your customer list is ready."
      emptyDescription="Customer accounts will appear here when they join the store."
    />
  );
}
