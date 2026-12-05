import { describe, expect, it } from "vitest";
import {
  canCancelOrder,
  formatOrderCurrency,
  formatOrderTitle,
  isShippedOrCompleted,
  resolveOrderItemMedia,
} from "./orders";

describe("order helpers", () => {
  it("allows cancellation only for PENDING and CONFIRMED orders", () => {
    expect(canCancelOrder("PENDING")).toBe(true);
    expect(canCancelOrder("CONFIRMED")).toBe(true);
    expect(canCancelOrder("SHIPPED")).toBe(false);
    expect(canCancelOrder("DELIVERED")).toBe(false);
    expect(canCancelOrder("CANCELLED")).toBe(false);

    expect(isShippedOrCompleted("SHIPPED")).toBe(true);
    expect(isShippedOrCompleted("DELIVERED")).toBe(true);
    expect(isShippedOrCompleted("PENDING")).toBe(false);
  });

  it("formats order titles cleanly from items", () => {
    expect(formatOrderTitle([], "049f85da-e7fc-43ec-9056-ca4ec03019b0")).toBe(
      "Order #049F85DA",
    );
    expect(
      formatOrderTitle(
        [{ productName: "Arc table lamp", unitPrice: 148, quantity: 1 }],
        "id-1",
      ),
    ).toBe("Arc table lamp");
    expect(
      formatOrderTitle(
        [
          { productName: "Arc table lamp", unitPrice: 148, quantity: 1 },
          { productName: "Still life vase", unitPrice: 64, quantity: 2 },
        ],
        "id-2",
      ),
    ).toBe("Arc table lamp & Still life vase");
    expect(
      formatOrderTitle(
        [
          { productName: "Arc table lamp", unitPrice: 148, quantity: 1 },
          { productName: "Still life vase", unitPrice: 64, quantity: 2 },
          { productName: "Sunday throw", unitPrice: 96, quantity: 1 },
        ],
        "id-3",
      ),
    ).toBe("Arc table lamp + 2 more items");
  });

  it("formats currency and resolves product images with fallback", () => {
    expect(formatOrderCurrency(148)).toBe("$148");
    expect(formatOrderCurrency("42.50")).toBe("$42.50");

    const withProductImage = resolveOrderItemMedia({
      productName: "Custom",
      unitPrice: 50,
      quantity: 1,
      product: { images: ["https://cdn.example.com/item.jpg"], slug: "custom" },
    });
    expect(withProductImage.src).toBe("https://cdn.example.com/item.jpg");

    const withCatalogFallback = resolveOrderItemMedia({
      productId: "00000000-0000-4000-8000-000000000001",
      productName: "Arc table lamp",
      unitPrice: 148,
      quantity: 1,
    });
    expect(withCatalogFallback.fallbackSrc).toBe("/images/arc-lamp.svg");
  });
});
