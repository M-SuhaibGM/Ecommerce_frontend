"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  LayoutDashboard,
  Package,
  Tags,
  UsersRound,
} from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";

const adminLinks = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: Tags },
  { label: "Orders", href: "/admin/orders", icon: ClipboardList },
  { label: "Customers", href: "/admin/customers", icon: UsersRound },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <AuthGuard role="ADMIN">
      <div className="page-wrap pb-16 pt-8 md:pb-24 md:pt-12">
        <div className="mb-8 border-b border-[#e2e1d9] pb-6">
          <p className="text-[10px] font-semibold tracking-[0.2em] text-[#89917f]">
            FORMA / STORE MANAGEMENT
          </p>
          <h1 className="font-display mt-2 text-4xl tracking-[-0.05em] text-[#2f3d33]">
            Admin workspace
          </h1>
        </div>
        <div className="grid gap-8 md:grid-cols-[200px_1fr] md:gap-12">
          <nav className="flex gap-1 overflow-x-auto md:flex-col">
            {adminLinks.map(({ label, href, icon: Icon }) => {
              const active =
                pathname === href ||
                (href !== "/admin" && pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex shrink-0 items-center gap-3 rounded-sm px-3 py-2.5 text-xs transition ${
                    active
                      ? "bg-[#e6e9df] font-medium text-[#30483a]"
                      : "text-[#777a71] hover:bg-[#efeee8] hover:text-[#30483a]"
                  }`}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="min-w-0">{children}</div>
        </div>
      </div>
    </AuthGuard>
  );
}
