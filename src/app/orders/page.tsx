import { AuthGuard } from "@/components/auth-guard";
import { DataResource } from "@/components/data-resource";

export default function OrdersPage() {
  return (
    <AuthGuard>
      <div className="page-wrap pb-16 pt-10 md:pb-24 md:pt-16">
        <div className="mb-8 border-b border-[#e2e1d9] pb-7">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
            YOUR ACCOUNT
          </p>
          <h1 className="font-display mt-2 text-5xl tracking-[-0.06em] text-[#2f3d33]">
            Order history
          </h1>
          <p className="mt-3 text-sm text-[#777a71]">
            The little things you chose, all in one place.
          </p>
        </div>
        <DataResource
          endpoint="/orders"
          emptyTitle="No orders yet."
          emptyDescription="Once you place your first order, we’ll keep its details and status right here."
        />
      </div>
    </AuthGuard>
  );
}
