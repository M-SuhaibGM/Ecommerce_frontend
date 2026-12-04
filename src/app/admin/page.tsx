import Link from "next/link";
import { ArrowRight, Boxes, ClipboardList, UsersRound } from "lucide-react";
import { DataResource } from "@/components/data-resource";

export default function AdminDashboardPage() {
  return (
    <section>
      <div className="mb-7">
        <p className="text-[10px] font-semibold tracking-[0.18em] text-[#89917f]">
          AT A GLANCE
        </p>
        <h2 className="font-display mt-2 text-3xl tracking-[-0.04em] text-[#344238]">
          Your store, thoughtfully managed.
        </h2>
        <p className="mt-2 text-xs leading-5 text-[#85887f]">
          A quick overview of your products, orders, customers, and revenue.
        </p>
      </div>
      <div className="mb-8 grid gap-3 sm:grid-cols-3">
        {[
          {
            label: "Products",
            href: "/admin/products",
            icon: Boxes,
            text: "Manage the collection",
          },
          {
            label: "Orders",
            href: "/admin/orders",
            icon: ClipboardList,
            text: "Track customer orders",
          },
          {
            label: "Customers",
            href: "/admin/customers",
            icon: UsersRound,
            text: "View your community",
          },
        ].map(({ label, href, icon: Icon, text }) => (
          <Link
            key={href}
            href={href}
            className="group border border-[#e2e1d9] bg-[#fffefa] p-4 transition hover:border-[#bac4b8]"
          >
            <div className="flex items-center justify-between">
              <Icon size={17} className="text-[#718773]" />
              <ArrowRight
                size={15}
                className="text-[#999b92] transition group-hover:translate-x-1 group-hover:text-[#405247]"
              />
            </div>
            <p className="mt-5 text-sm font-medium text-[#39463c]">{label}</p>
            <p className="mt-1 text-[10px] text-[#85887f]">{text}</p>
          </Link>
        ))}
      </div>
      <div className="border-t border-[#e2e1d9] pt-6">
        <p className="mb-4 text-[10px] font-semibold tracking-[0.18em] text-[#89917f]">
          STORE ACTIVITY
        </p>
        <DataResource
          endpoint="/admin/dashboard"
          emptyTitle="Your store is ready."
          emptyDescription="Store activity will appear here as products and orders are added."
        />
      </div>
    </section>
  );
}
