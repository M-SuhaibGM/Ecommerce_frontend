import { z } from "zod";

export function isHttpsImageUrl(value: string): boolean {
  if (!value.startsWith("https://")) return false;
  try {
    return new URL(value).protocol === "https:";
  } catch {
    return false;
  }
}

const imageUrlSchema = z
  .string()
  .trim()
  .min(1, "Enter an image URL.")
  .max(2048, "Image URLs must be 2048 characters or fewer.")
  .refine(isHttpsImageUrl, "Image URLs must start with https://.");

export const productFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters.")
    .max(200, "Product name must be 200 characters or fewer.")
    .refine(
      (value) => !/\p{N}/u.test(value),
      "Product name cannot contain numbers.",
    ),
  slug: z
    .string()
    .trim()
    .min(1, "Enter a product slug.")
    .max(220, "Slug must be 220 characters or fewer.")
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/i,
      "Use letters, numbers, and hyphens for the slug.",
    ),
  categoryId: z.string().uuid("Choose a valid product category."),
  description: z
    .string()
    .trim()
    .min(1, "Enter a product description.")
    .max(10000, "Description must be 10,000 characters or fewer."),
  price: z
    .string()
    .trim()
    .min(1, "Enter a product price.")
    .regex(/^\d+(?:\.\d{1,2})?$/, "Enter a valid price with up to 2 decimals.")
    .transform(Number)
    .pipe(z.number().finite().min(0).max(99999999.99)),
  sku: z
    .string()
    .trim()
    .min(1, "Enter a product SKU.")
    .max(100, "SKU must be 100 characters or fewer."),
  stock: z
    .string()
    .trim()
    .min(1, "Enter a stock quantity.")
    .regex(/^\d+$/, "Stock must be a whole number.")
    .transform(Number)
    .pipe(z.number().int().min(0).max(1000000000)),
  images: z
    .string()
    .transform((value) =>
      value
        .split(/\r?\n/)
        .map((image) => image.trim())
        .filter(Boolean),
    )
    .pipe(z.array(imageUrlSchema).max(20, "Add no more than 20 images.")),
  isActive: z.boolean(),
});
