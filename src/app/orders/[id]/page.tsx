"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { DataResource } from "@/components/data-resource";

function OrderDetail() {
  const params = useParams<{ id: string }>();
  const orderId = params.id;
  const endpoint = `/orders/${encodeURIComponent(orderId)}`;

  return (
    <div className="page-wrap pb-16 pt-10 md:pb-24 md:pt-16">
      <Link
        href="/orders"
        className="inline-flex items-center gap-2 text-xs text-[#777a71] hover:text-[#2f493e]"
      >
        <ArrowLeft size={14} /> Back to order history
      </Link>
      <div className="mb-8 mt-6 border-b border-[#e2e1d9] pb-7">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
          YOUR ACCOUNT / ORDER
        </p>
        <h1 className="font-display mt-2 break-all text-4xl tracking-[-0.05em] text-[#2f3d33]">
          Order details
        </h1>
      </div>
      <DataResource
        endpoint={endpoint}
        emptyTitle="We couldn't find this order."
        emptyDescription="Check the link or return to your order history."
      />
    </div>
  );
}

export default function OrderDetailPage() {
  return (
    <AuthGuard>
      <OrderDetail />
    </AuthGuard>
  );
}
