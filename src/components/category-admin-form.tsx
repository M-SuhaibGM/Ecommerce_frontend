"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoryAdminForm({ categoryId }: { categoryId?: string }) {
  const router = useRouter();
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(Boolean(categoryId));
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(Boolean(categoryId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!categoryId || !accessToken) return;
    let active = true;

    apiRequest<{
      category: {
        id: string;
        name: string;
        slug: string;
        description: string | null;
      };
    }>(`/admin/categories/${encodeURIComponent(categoryId)}`, {}, accessToken)
      .then(({ category }) => {
        if (!active) return;
        setName(category.name);
        setSlug(category.slug);
        setDescription(category.description ?? "");
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load category details.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken, categoryId]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest(
        categoryId
          ? `/admin/categories/${encodeURIComponent(categoryId)}`
          : "/admin/categories",
        {
          method: categoryId ? "PATCH" : "POST",
          body: JSON.stringify({ name, slug, description }),
        },
        accessToken,
      );
      toast.success(
        categoryId ? "Category updated." : "Category created.",
      );
      router.push("/admin/categories");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not save category.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section aria-busy="true" className="max-w-2xl space-y-5">
        <Skeleton className="h-4 w-32 bg-[#e6e9df]" />
        <Skeleton className="h-9 w-52 bg-[#e6e9df]" />
        <Skeleton className="h-11 w-full bg-[#e6e9df]" />
        <Skeleton className="h-11 w-full bg-[#e6e9df]" />
        <Skeleton className="h-28 w-full bg-[#e6e9df]" />
      </section>
    );
  }

  return (
    <section className="max-w-2xl">
      <Link
        href="/admin/categories"
        className="inline-flex items-center gap-2 text-xs text-[#777a71] hover:text-[#2f493e]"
      >
        <ArrowLeft size={14} /> Back to categories
      </Link>
      <h2 className="font-display mt-5 text-3xl tracking-[-0.04em] text-[#344238]">
        {categoryId ? "Edit category" : "Add a category"}
      </h2>
      <p className="mt-2 text-xs leading-5 text-[#85887f]">
        Categories make it easier for customers to find what feels right.
      </p>
      <form onSubmit={submit} className="mt-7 space-y-5">
        <div className="space-y-2">
          <Label htmlFor="category-name" className="text-xs text-[#555d54]">
            Name
          </Label>
          <Input
            id="category-name"
            required
            value={name}
            onChange={(event) => {
              const nextName = event.target.value;
              setName(nextName);
              if (!slugTouched) {
                setSlug(slugify(nextName));
              }
            }}
            className="h-11 rounded-sm border-[#d9dbd2] bg-[#fffefa]"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category-slug" className="text-xs text-[#555d54]">
            Slug
          </Label>
          <Input
            id="category-slug"
            required
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(event.target.value);
            }}
            placeholder="e.g. tabletop"
            className="h-11 rounded-sm border-[#d9dbd2] bg-[#fffefa]"
          />
        </div>
        <div className="space-y-2">
          <Label
            htmlFor="category-description"
            className="text-xs text-[#555d54]"
          >
            Description (optional)
          </Label>
          <Textarea
            id="category-description"
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="resize-y rounded-sm border-[#d9dbd2] bg-[#fffefa]"
          />
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-sm border border-[#e9d4cf] bg-[#fbf2ef] px-3 py-2 text-xs text-[#9b5146]"
          >
            {error}
          </p>
        )}
        <div className="flex gap-3">
          <Button
            type="submit"
            disabled={saving}
            className="h-11 rounded-sm px-6 text-xs"
          >
            {saving ? (
              <>
                <LoaderCircle className="animate-spin" size={15} /> Saving
              </>
            ) : categoryId ? (
              "Save changes"
            ) : (
              "Create category"
            )}
          </Button>
          <Link
            href="/admin/categories"
            className="inline-flex h-11 items-center px-4 text-xs text-[#777a71] hover:text-[#2f493e]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </section>
  );
}
