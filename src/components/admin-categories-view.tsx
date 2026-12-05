"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CircleAlert,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Tags,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "@/lib/api";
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

type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count?: { products: number };
};

type CategoriesState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; categories: AdminCategory[] };

export function AdminCategoriesView() {
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const userId = useAppSelector((state) => state.auth.user?.id);
  const accessTokenRef = useRef(accessToken);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);

  const [state, setState] = useState<CategoriesState>({ status: "loading" });
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    const token = accessTokenRef.current;
    if (!token) return;
    setState({ status: "loading" });
    try {
      const data = await apiRequest<{ categories: AdminCategory[] }>(
        "/admin/categories",
        {},
        token,
      );
      setState({ status: "ready", categories: data.categories ?? [] });
    } catch (error) {
      setState({
        status: "error",
        message:
          error instanceof Error
            ? error.message
            : "Could not load categories.",
      });
    }
  }, []);

  useEffect(() => {
    if (!userId || !accessTokenRef.current) return;
    let active = true;
    const token = accessTokenRef.current;

    apiRequest<{ categories: AdminCategory[] }>("/admin/categories", {}, token)
      .then((data) => {
        if (active) {
          setState({ status: "ready", categories: data.categories ?? [] });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "Could not load categories.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const filteredCategories = useMemo(() => {
    if (state.status !== "ready") return [];
    const q = query.trim().toLowerCase();
    if (!q) return state.categories;
    return state.categories.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.slug.toLowerCase().includes(q) ||
        (cat.description ?? "").toLowerCase().includes(q),
    );
  }, [query, state]);

  async function confirmDelete() {
    const token = accessTokenRef.current;
    if (!token || !deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await apiRequest(
        `/admin/categories/${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" },
        token,
      );
      setState((current) => {
        if (current.status !== "ready") return current;
        return {
          status: "ready",
          categories: current.categories.filter(
            (entry) => entry.id !== deleteTarget.id,
          ),
        };
      });
      toast.success(`${deleteTarget.name} was deleted.`);
      setDeleteTarget(null);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not delete category.",
      );
    } finally {
      setDeleting(false);
    }
  }

  if (state.status === "loading") {
    return (
      <div aria-busy="true" aria-label="Loading categories" className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-36 rounded-xl bg-[#e6e9df]" />
        ))}
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="rounded-xl border border-[#e9d4cf] bg-[#fbf2ef] p-6">
        <div className="flex items-center gap-2 text-sm font-medium text-[#8f4e45]">
          <CircleAlert size={16} /> Could not load categories
        </div>
        <p role="alert" className="mt-2 text-xs leading-5 text-[#9b625a]">
          {state.message}
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void loadCategories()}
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
            Categories
          </h2>
          <p className="mt-2 max-w-lg text-xs leading-5 text-[#85887f]">
            Create, edit, and organize product collections across your storefront.
          </p>
        </div>
        <Link
          href="/admin/categories/new"
          className={buttonVariants({
            className: "h-10 shrink-0 rounded-lg px-4 text-xs",
          })}
        >
          <Plus size={15} /> New category
        </Link>
      </div>

      {state.categories.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#d6d7ce] bg-[#fffefa] px-6 py-14 text-center">
          <Tags className="mx-auto text-[#89917f]" size={26} strokeWidth={1.5} />
          <h3 className="font-display mt-3 text-2xl text-[#344238]">
            No categories yet.
          </h3>
          <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-[#777a71]">
            Create a category to organize products in your collection.
          </p>
          <Link
            href="/admin/categories/new"
            className={buttonVariants({
              className: "mt-5 h-10 rounded-lg px-5 text-xs",
            })}
          >
            <Plus size={14} /> Add category
          </Link>
        </div>
      ) : (
        <>
          <div className="relative max-w-sm">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#89917f]"
            />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search categories…"
              className="h-9 rounded-lg border-[#d9dbd2] bg-[#fffefa] pl-9 text-xs"
            />
          </div>

          {filteredCategories.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#d6d7ce] bg-[#fffefa] px-6 py-12 text-center">
              <p className="font-display text-2xl text-[#344238]">
                No matching categories
              </p>
              <p className="mt-2 text-xs text-[#777a71]">
                Try a different search term.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredCategories.map((category) => {
                const productCount = category._count?.products ?? 0;

                return (
                  <article
                    key={category.id}
                    className="flex flex-col justify-between rounded-xl border border-[#e2e1d9] bg-[#fffefa] p-5 transition hover:border-[#c8cabf]"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full border border-[#e2e1d9] bg-[#f7f6f2] px-2.5 py-0.5 font-mono text-[10px] text-[#788675]">
                          /{category.slug}
                        </span>
                        <span className="rounded-full border border-[#d8ded2] bg-[#f4f7f2] px-2.5 py-0.5 text-[10px] font-medium text-[#405247]">
                          {productCount}{" "}
                          {productCount === 1 ? "product" : "products"}
                        </span>
                      </div>

                      <h3 className="font-display mt-3 text-2xl text-[#2f3d33]">
                        {category.name}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-[#777a71]">
                        {category.description || "No description added yet."}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center gap-2 border-t border-[#efeee8] pt-4">
                      <Link
                        href={`/admin/categories/${encodeURIComponent(category.id)}/edit`}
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
                        onClick={() => setDeleteTarget(category)}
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
              Delete category?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-6 text-[#777a71]">
              {deleteTarget && (deleteTarget._count?.products ?? 0) > 0
                ? `"${deleteTarget.name}" currently has ${deleteTarget._count?.products} product(s). Move or delete those products before deleting this category.`
                : `Are you sure you want to delete "${deleteTarget?.name}"? This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="border-[#e5e3db] bg-[#f7f6f2]">
            <AlertDialogCancel disabled={deleting} className="rounded-lg">
              Cancel
            </AlertDialogCancel>
            {deleteTarget && (deleteTarget._count?.products ?? 0) === 0 && (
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
                    Delete category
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
