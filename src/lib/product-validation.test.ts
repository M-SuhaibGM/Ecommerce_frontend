import { describe, expect, it } from "vitest";
import { productFormSchema } from "./product-validation";

const validProduct = {
  name: "Handmade Vase",
  slug: "handmade-vase",
  categoryId: "550e8400-e29b-41d4-a716-446655440000",
  description: "A handmade ceramic vase.",
  price: "24.99",
  sku: "VASE-01",
  stock: "5",
  images: "https://example.com/vase.webp",
  isActive: true,
};

describe("productFormSchema", () => {
  it("parses numeric fields and HTTPS image URLs", () => {
    expect(productFormSchema.parse(validProduct)).toMatchObject({
      price: 24.99,
      stock: 5,
      images: ["https://example.com/vase.webp"],
    });
  });

  it("rejects digits in product names and image URLs without https://", () => {
    expect(
      productFormSchema.safeParse({
        ...validProduct,
        name: "Vase 2",
      }).success,
    ).toBe(false);
    expect(
      productFormSchema.safeParse({
        ...validProduct,
        images: "http://example.com/vase.webp",
      }).success,
    ).toBe(false);
    expect(
      productFormSchema.safeParse({
        ...validProduct,
        images: "https:example.com/vase.webp",
      }).success,
    ).toBe(false);
  });

  it("rejects invalid prices and non-integer stock", () => {
    expect(
      productFormSchema.safeParse({
        ...validProduct,
        price: "",
        stock: "1.5",
      }).success,
    ).toBe(false);
  });
});
