"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Boxes,
  CircleAlert,
  Eye,
  EyeOff,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
import { formatOrderCurrency } from "@/lib/orders";
import { ProductImage } from "@/components/product-image";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSelector } from "@/store/hooks";

type AdminProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: string | number;
  sku: string;
  stock: number;
  images: string[];
  isActive: boolean;
  category?: { id: string; name: string; slug: string } | null;
  _count?: { orderItems: number };
};

type ProductsState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; products: AdminProduct[] };

export function AdminProductsView() {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const userId = useAppSelector((state) => state.auth.user?.id);
  const accessTokenRef = useRef(accessToken);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const [state, setState] = useState<ProductsState>({ status: "loading" });
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [visibilityFilter, setVisibilityFilter] = useState<
    "ALL" | "ACTIVE" | "HIDDEN"
  >("ALL");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminProduct | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(async () => {
    const token = accessTokenRef.current;
    if (!token) return;
    setState({ status: "loading" });
    try {
      const data = await apiRequest<{ products: AdminProduct[] }>(
        "/admin/products",
        {},
        token,
      );
      setState({ status: "ready", products: data.products ?? [] });
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error ? error.message : "Could not load products.",
      });
    }
  }, []);

  useEffect(() => {
    if (!userId || !accessTokenRef.current) return;
    let active = true;
    const token = accessTokenRef.current;

    apiRequest<{ products: AdminProduct[] }>("/admin/products", {}, token)
      .then((data) => {
        if (active) setState({ status: "ready", products: data.products ?? [] });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not load products.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const categoryOptions = useMemo(() => {
    if (state.status !== "ready") return [];
    const seen = new Map<string, string>();
    for (const product of state.products) {
      if (product.category) {
        seen.set(product.category.id, product.category.name);
      }
    }
    return [...seen.entries()].map(([id, name]) => ({ id, name }));
  }, [state]);

  const filteredProducts = useMemo(() => {
    if (state.status !== "ready") return [];
    const q = query.trim().toLowerCase();
    return state.products.filter((product) => {
      if (
        categoryFilter !== "ALL" &&
        product.category?.id !== categoryFilter
      ) {
        return false;
      }
      if (visibilityFilter === "ACTIVE" && !product.isActive) return false;
      if (visibilityFilter === "HIDDEN" && product.isActive) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.sku.toLowerCase().includes(q) ||
        product.slug.toLowerCase().includes(q)
      );
    });
  }, [categoryFilter, query, state, visibilityFilter]);

  async function toggleVisibility(product: AdminProduct) {
    const token = accessTokenRef.current;
    if (!token || togglingId) return;
    setTogglingId(product.id);
    try {
      const result = await apiRequest<{ product: AdminProduct }>(
        `/admin/products/${encodeURIComponent(product.id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: !product.isActive }),
        },
        token,
      );
      setState((current) => {
        if (current.status !== "ready") return current;
        return {
          status: "ready",
          products: current.products.map((entry) =>
            entry.id === product.id ? result.product : entry,
          ),
        };
      });
      toast.success(
        result.product.isActive
          ? `${product.name} is now visible in the storefront.`
          : `${product.name} is now hidden from the storefront.`,
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not update product visibility.",
      );
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    const token = accessTokenRef.current;
    if (!token || !deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await apiRequest(
        `/admin/products/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" },
        token,
      );
      setState((current) => {
        if (current.status !== "ready") return current;
        return {
          status: "ready",
          products: current.products.filter(
            (entry) => entry.id !== deleteTarget.id,
          ),
        };
      });
      toast.success(`${deleteTarget.name} was deleted.`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete product.",
      );
    } finally {
      setDeleting(false);
    }
  }

  if (state.status === "loading") {
    return (
      <div aria-busy="true" aria-label="Loading products" className="space-y-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-xl bg-[#e6e9df]" />
        ))}
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="rounded-xl border border-[#e9d4cf] bg-[#fbf2ef] p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-[#8f4e45]">
          <CircleAlert size={16} /> Could not load products
        </div>
        <p role="alert" className="mt-2 text-xs leading-5 text-[#9b625a]">
          {state.message}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadProducts()}
          className="mt-4 rounded-lg border-[#dfc1ba] bg-white text-xs text-[#8f4e45] hover:bg-[#fdf8f6]"
        >
          <RefreshCw size={13} /> Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-display text-3xl tracking-[-0.04em] text-[#344238]">
            Products
          </h2>
          <p className="mt-2 max-w-lg text-xs leading-5 text-[#85887f]">
            Create, edit, organize, and manage storefront visibility and inventory.
          </p>
        </div>
        <Link
          href="/admin/products/new"
          className={buttonVariants({
            className: "h-10 shrink-0 rounded-lg px-4 text-xs",
          })}
        >
          <Plus size={15} /> New product
        </Link>
      </div>

      {state.products.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d6d7ce] bg-[#fffefa] px-6 py-14 text-center">
          <Boxes className="mx-auto text-[#89917f]" size={26} strokeWidth={1.5} />
          <h3 className="font-display mt-3 text-2xl text-[#344238]">
            Your collection starts here.
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#777a71]">
            Create your first product to start building the collection.
          </p>
          <Link
            href="/admin/products/new"
            className={buttonVariants({
              className: "mt-5 h-10 rounded-lg px-5 text-xs",
            })}
          >
            <Plus size={14} /> Add product
          </Link>
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#89917f]"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by product name or SKU…"
                className="h-9 rounded-lg border-[#d9dbd2] bg-[#fffefa] pl-9 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Filter by category"
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="h-9 rounded-lg border border-[#d9dbd2] bg-[#fffefa] px-3 text-xs text-[#2f3d33] outline-none"
              >
                <option value="ALL">All categories</option>
                {categoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by visibility"
                value={visibilityFilter}
                onChange={(event) =>
                  setVisibilityFilter(
                    event.target.value as "ALL" | "ACTIVE" | "HIDDEN",
                  )
                }
                className="h-9 rounded-lg border border-[#d9dbd2] bg-[#fffefa] px-3 text-xs text-[#2f3d33] outline-none"
              >
                <option value="ALL">All visibility</option>
                <option value="ACTIVE">Visible only</option>
                <option value="HIDDEN">Hidden only</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d6d7ce] bg-[#fffefa] px-6 py-12 text-center">
              <p className="font-display text-2xl text-[#344238]">
                No matching products
              </p>
              <p className="mt-2 text-xs text-[#777a71]">
                Try clearing your search or category filter.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProducts.map((product) => {
                const orderCount = product._count?.orderItems ?? 0;
                const stockClass =
                  product.stock === 0
                    ? "border-[#e9d4cf] bg-[#fbf2ef] text-[#9b5146]"
                    : product.stock <= 5
                      ? "border-[#e6d5b2] bg-[#fbf5e8] text-[#8a601b]"
                      : "border-[#c7d9cc] bg-[#eaf2ec] text-[#2f5a43]";

                return (
                  <article
                    key={product.id}
                    className="flex flex-col gap-4 rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-4 transition hover:border-[#c8cabf] sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <div className="relative size-18 shrink-0 overflow-hidden rounded-lg border border-[#e6e5dc] bg-[#f3f1ea]">
                        <ProductImage
                          src={product.images[0] || "/images/still-life-vase.svg"}
                          fallbackSrc="/images/still-life-vase.svg"
                          alt={product.name}
                          sizes="72px"
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {product.category && (
                            <span className="rounded-full border border-[#e2e1d9] bg-[#f7f6f2] px-2.5 py-0.5 text-[10px] font-medium text-[#5d625a]">
                              {product.category.name}
                            </span>
                          )}
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${stockClass}`}
                          >
                            {product.stock === 0
                              ? "Out of stock"
                              : `${product.stock} in stock`}
                          </span>
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${
                              product.isActive
                                ? "border-[#d8ded2] bg-[#f4f7f2] text-[#405247]"
                                : "border-[#e2e1d9] bg-[#f2f1eb] text-[#777a71]"
                            }`}
                          >
                            {product.isActive ? "Visible" : "Hidden"}
                          </span>
                        </div>

                        <h3 className="font-display mt-1.5 truncate text-xl text-[#2f3d33]">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#777a71]">
                          SKU: <span className="font-mono">{product.sku}</span> ·{" "}
                          <span className="font-medium text-[#2f3d33]">
                            {formatOrderCurrency(product.price)}
                          </span>
                          {orderCount > 0 && (
                            <span>
                              {" "}
                              · {orderCount} {orderCount === 1 ? "order" : "orders"}
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={togglingId === product.id}
                        onClick={() => void toggleVisibility(product)}
                        className="h-8 rounded-lg border-[#d9dbd2] bg-white px-3 text-xs text-[#4c554d]"
                      >
                        {togglingId === product.id ? (
                          <LoaderCircle className="animate-spin" size={13} />
                        ) : product.isActive ? (
                          <EyeOff size={13} />
                        ) : (
                          <Eye size={13} />
                        )}
                        {product.isActive ? "Hide" : "Show"}
                      </Button>

                      <Link
                        href={`/admin/products/${encodeURIComponent(product.id)}/edit`}
                        className={buttonVariants({
                          variant: "outline",
                          size: "sm",
                          className:
                            "h-8 rounded-lg border-[#d9dbd2] bg-[#f7f6f2] px-3 text-xs text-[#2f493e] hover:bg-[#ecece4]",
                        })}
                      >
                        <Pencil size={13} /> Edit
                      </Link>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDeleteTarget(product)}
                        className="h-8 rounded-lg border-[#e4c9c3] bg-white px-3 text-xs text-[#9b5146] hover:border-[#d5aba2] hover:bg-[#fbf2ef] hover:text-[#7f3c32]"
                      >
                        <Trash2 size={13} /> Delete
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent className="rounded-2xl border border-[#e5e3db] bg-[#fffefa]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-2xl tracking-tight text-[#2f3d33]">
              Delete product?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-6 text-[#777a71]">
              {deleteTarget && (deleteTarget._count?.orderItems ?? 0) > 0
                ? `"${deleteTarget.name}" is linked to past customer orders, so it cannot be deleted. Hide it from the storefront instead.`
                : `Are you sure you want to permanently delete "${deleteTarget?.name}"? This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-[#e5e3db] bg-[#f7f6f2]">
            <AlertDialogCancel disabled={deleting} className="rounded-lg">
              Cancel
            </AlertDialogCancel>
            {deleteTarget && (deleteTarget._count?.orderItems ?? 0) === 0 && (
              <Button
                type="button"
                variant="destructive"
                disabled={deleting}
                onClick={() => void confirmDelete()}
                className="rounded-lg"
              >
                {deleting ? (
                  <>
                    <LoaderCircle className="animate-spin" size={14} />
                    Deleting
                  </>
                ) : (
                  <>
                    <Trash2 size={14} />
                    Delete product
                  </>
                )}
              </Button>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
