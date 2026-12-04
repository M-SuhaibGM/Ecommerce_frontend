"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest } from "@/lib/api";
import { useAppSelector } from "@/store/hooks";

export function CategoryAdminForm() {
  const router = useRouter();
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken) return;
    setSaving(true);
    setError("");
    try {
      await apiRequest(
        "/admin/categories",
        {
          method: "POST",
          body: JSON.stringify({ name, slug, description }),
        },
        accessToken,
      );
      router.push("/admin/categories");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not create category.",
      );
    } finally {
      setSaving(false);
    }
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
        Add a category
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
            onChange={(event) => setName(event.target.value)}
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
            onChange={(event) => setSlug(event.target.value)}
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
        <Button
          type="submit"
          disabled={saving}
          className="h-11 rounded-sm px-6 text-xs"
        >
          {saving ? (
            <>
              <LoaderCircle className="animate-spin" size={15} /> Saving
            </>
          ) : (
            "Create category"
          )}
        </Button>
      </form>
    </section>
  );
}
