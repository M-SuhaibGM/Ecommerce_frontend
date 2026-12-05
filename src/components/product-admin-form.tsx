"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, LoaderCircle, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiRequest, getFreshAccessToken } from "@/lib/api";
import { useUploadThing } from "@/lib/uploadthing";
import { useAppSelector } from "@/store/hooks";

const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024;
const allowedImageTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];

type CategoryOption = {
  id: string;
  name: string;
};

type ProductFormState = {
  name: string;
  slug: string;
  categoryId: string;
  description: string;
  price: string;
  sku: string;
  stock: string;
  images: string;
  isActive: boolean;
};

const emptyProduct: ProductFormState = {
  name: "",
  slug: "",
  categoryId: "",
  description: "",
  price: "",
  sku: "",
  stock: "0",
  images: "",
  isActive: true,
};

function slugifyProductName(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductAdminForm({ productId }: { productId?: string }) {
  const router = useRouter();
  const accessToken = useAppSelector((state) => state.auth.accessToken);
  const accessTokenRef = useRef(accessToken);
  useEffect(() => {
    accessTokenRef.current = accessToken;
  }, [accessToken]);
  const [values, setValues] = useState(emptyProduct);
  const [slugTouched, setSlugTouched] = useState(Boolean(productId));
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [error, setError] = useState("");
  const { startUpload, isUploading } = useUploadThing("productImage", {
    headers: async (): Promise<HeadersInit> => {
      const token = await getFreshAccessToken(accessTokenRef.current);
      return token ? { Authorization: `Bearer ${token}` } : {};
    },
    onClientUploadComplete: (uploadedFiles) => {
      const uploadedImage = uploadedFiles[0];
      if (!uploadedImage) {
        setUploadError("Upload completed without returning an image URL.");
        return;
      }

      setValues((current) => ({
        ...current,
        images: [current.images.trim(), uploadedImage.ufsUrl]
          .filter(Boolean)
          .join("\n"),
      }));
      setUploadError("");
    },
    onUploadError: (uploadError) => {
      setUploadError(uploadError.message);
    },
  });

  useEffect(() => {
    if (!accessToken) return;
    let active = true;

    Promise.all([
      apiRequest<CategoryOption[] | { categories: CategoryOption[] }>(
        "/categories",
      ),
      productId
        ? apiRequest<{
            product?: {
              name: string;
              slug: string;
              categoryId: string;
              description: string;
              price: number;
              sku: string;
              stock: number;
              images: string[];
              isActive: boolean;
            };
          }>(`/admin/products/${encodeURIComponent(productId)}`, {}, accessToken)
        : Promise.resolve(null),
    ])
      .then(([categoryResult, productResult]) => {
        if (!active) return;
        const categoryList = Array.isArray(categoryResult)
          ? categoryResult
          : categoryResult.categories;
        setCategories(categoryList);
        const product = productResult?.product;
        if (product) {
          setValues({
            name: product.name,
            slug: product.slug,
            categoryId: product.categoryId,
            description: product.description,
            price: String(product.price),
            sku: product.sku,
            stock: String(product.stock),
            images: product.images.join("\n"),
            isActive: product.isActive,
          });
        }
      })
      .catch((requestError: unknown) => {
        if (active) {
          setError(
            requestError instanceof Error
              ? requestError.message
              : "Could not load product details.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken, productId]);

  function update<K extends keyof ProductFormState>(
    key: K,
    value: ProductFormState[K],
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function uploadImage(file: File) {
    setUploadError("");
    if (!allowedImageTypes.includes(file.type)) {
      setUploadError("Choose a JPEG, PNG, WebP, or AVIF image.");
      return;
    }
    if (file.size === 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
      setUploadError("Choose an image smaller than 10 MB.");
      return;
    }
    if (!accessToken) {
      setUploadError("Sign in as an admin before uploading images.");
      return;
    }

    try {
      void startUpload([file]).catch((requestError: unknown) => {
        setUploadError(
          requestError instanceof Error
            ? requestError.message
            : "Could not upload this image.",
        );
      });
    } catch (requestError) {
      setUploadError(
        requestError instanceof Error
          ? requestError.message
          : "Could not upload this image.",
      );
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!accessToken) return;
    setSaving(true);
    setError("");

    try {
      await apiRequest(
        productId
          ? `/admin/products/${encodeURIComponent(productId)}`
          : "/admin/products",
        {
          method: productId ? "PATCH" : "POST",
          body: JSON.stringify({
            ...values,
            price: Number(values.price),
            stock: Number(values.stock),
            images: values.images
              .split("\n")
              .map((image) => image.trim())
              .filter(Boolean),
          }),
        },
        accessToken,
      );
      toast.success(productId ? "Product updated." : "Product created.");
      router.push("/admin/products");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not save product.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <section
        aria-busy="true"
        aria-label="Loading product form"
        className="max-w-3xl space-y-7"
      >
        <div className="space-y-3">
          <Skeleton className="h-3 w-24 bg-[#e6e9df]" />
          <Skeleton className="h-9 w-56 bg-[#e6e9df]" />
          <Skeleton className="h-3 w-full max-w-lg bg-[#e6e9df]" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-3 w-20 bg-[#e6e9df]" />
              <Skeleton className="h-11 w-full rounded-sm bg-[#e6e9df]" />
            </div>
          ))}
        </div>
        <Skeleton className="h-28 w-full rounded-sm bg-[#e6e9df]" />
        <Skeleton className="h-11 w-36 rounded-sm bg-[#e6e9df]" />
      </section>
    );
  }

  return (
    <section className="max-w-3xl">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-2 text-xs text-[#777a71] hover:text-[#2f493e]"
      >
        <ArrowLeft size={14} /> Back to products
      </Link>
      <h2 className="font-display mt-5 text-3xl tracking-[-0.04em] text-[#344238]">
        {productId ? "Edit product" : "Add a product"}
      </h2>
      <p className="mt-2 text-xs leading-5 text-[#85887f]">
        Add the details customers need to discover and choose this product.
      </p>

      <form onSubmit={submit} className="mt-7 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="product-name"
            label="Product name"
            value={values.name}
            onChange={(value) => {
              setValues((current) => ({
                ...current,
                name: value,
                slug: slugTouched ? current.slug : slugifyProductName(value),
              }));
            }}
            required
          />
          <FormField
            id="product-slug"
            label="Slug"
            value={values.slug}
            onChange={(value) => {
              setSlugTouched(true);
              update("slug", value);
            }}
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="categoryId" className="text-xs text-[#555d54]">
              Category
            </Label>
            <select
              id="categoryId"
              required
              value={values.categoryId}
              onChange={(event) => update("categoryId", event.target.value)}
              className="h-11 w-full rounded-sm border border-[#d9dbd2] bg-[#fffefa] px-3 text-sm outline-none focus:border-[#809082]"
            >
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {categories.length === 0 && (
              <p className="text-[10px] text-[#92958b]">
                Add a category first to connect this product.
              </p>
            )}
          </div>
          <FormField
            id="product-sku"
            label="SKU"
            value={values.sku}
            onChange={(value) => update("sku", value)}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="description" className="text-xs text-[#555d54]">
            Description
          </Label>
          <Textarea
            id="description"
            required
            rows={4}
            value={values.description}
            onChange={(event) => update("description", event.target.value)}
            className="resize-y rounded-sm border-[#d9dbd2] bg-[#fffefa]"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            id="price"
            label="Price"
            type="number"
            min="0"
            step="0.01"
            value={values.price}
            onChange={(value) => update("price", value)}
            required
          />
          <FormField
            id="stock"
            label="Stock"
            type="number"
            min="0"
            step="1"
            value={values.stock}
            onChange={(value) => update("stock", value)}
            required
          />
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="image-upload" className="text-xs text-[#555d54]">
              Product images
            </Label>
            <span className="text-[10px] text-[#92958b]">Up to 8 MB each</span>
          </div>
          <label
            htmlFor="image-upload"
            className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-sm border border-dashed border-[#bfc4b9] bg-[#f7f6f1] px-3 text-xs text-[#43564a] hover:bg-[#f0f0e9] has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60"
          >
            {isUploading ? (
              <LoaderCircle className="animate-spin" size={15} />
            ) : (
              <Upload size={15} />
            )}
            {isUploading ? "Uploading image…" : "Upload image"}
            <input
              id="image-upload"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={isUploading}
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (file) void uploadImage(file);
              }}
              className="sr-only"
            />
          </label>
          <Label htmlFor="images" className="sr-only">
            Image URLs
          </Label>
          <Textarea
            id="images"
            rows={3}
            placeholder="One public image URL per line"
            value={values.images}
            onChange={(event) => update("images", event.target.value)}
            className="resize-y rounded-sm border-[#d9dbd2] bg-[#fffefa]"
          />
          <p className="text-[10px] leading-5 text-[#92958b]">
            Uploaded images are added here. You can also paste public Unsplash
            or other image URLs, one per line.
          </p>
          {uploadError && (
            <p role="alert" className="text-xs leading-5 text-[#9b5146]">
              {uploadError}
            </p>
          )}
        </div>
        <label className="flex items-center gap-2 text-xs text-[#5c645b]">
          <input
            type="checkbox"
            checked={values.isActive}
            onChange={(event) => update("isActive", event.target.checked)}
            className="size-4 accent-[#2f493e]"
          />
          Visible in the storefront
        </label>

        {error && (
          <p
            role="alert"
            className="rounded-sm border border-[#e9d4cf] bg-[#fbf2ef] px-3 py-2 text-xs leading-5 text-[#9b5146]"
          >
            {error}
          </p>
        )}
        <div className="flex gap-3 pt-1">
          <Button
            type="submit"
            disabled={saving || isUploading || categories.length === 0}
            className="h-11 rounded-sm px-6 text-xs"
          >
            {saving ? (
              <>
                <LoaderCircle className="animate-spin" size={15} /> Saving
              </>
            ) : productId ? (
              "Save changes"
            ) : (
              "Create product"
            )}
          </Button>
          <Link
            href="/admin/products"
            className="inline-flex h-11 items-center px-4 text-xs text-[#777a71] hover:text-[#2f493e]"
          >
            Cancel
          </Link>
        </div>
      </form>
    </section>
  );
}

function FormField({
  id,
  label,
  value,
  onChange,
  type = "text",
  required = false,
  min,
  step,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  min?: string;
  step?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-xs text-[#555d54]">
        {label}
      </Label>
      <Input
        id={id}
        type={type}
        min={min}
        step={step}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-sm border-[#d9dbd2] bg-[#fffefa]"
      />
    </div>
  );
}
