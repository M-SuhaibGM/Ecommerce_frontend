import { describe, expect, it } from "vitest";
import cartReducer, { addItem, removeItem, setQuantity } from "./cart-slice";

describe("cart reducer", () => {
  it("increments an existing product line instead of duplicating it", () => {
    const first = cartReducer(
      undefined,
      addItem({
        productId: "00000000-0000-4000-8000-000000000001",
        quantity: 1,
      }),
    );
    const next = cartReducer(
      first,
      addItem({
        productId: "00000000-0000-4000-8000-000000000001",
        quantity: 2,
      }),
    );

    expect(next.items).toEqual([
      {
        productId: "00000000-0000-4000-8000-000000000001",
        quantity: 3,
      },
    ]);
  });

  it("removes a line when its quantity is set to zero", () => {
    const populated = cartReducer(
      undefined,
      addItem({
        productId: "00000000-0000-4000-8000-000000000002",
        quantity: 1,
      }),
    );

    expect(
      cartReducer(
        populated,
        setQuantity({
          productId: "00000000-0000-4000-8000-000000000002",
          quantity: 0,
        }),
      ).items,
    ).toEqual([]);
  });

  it("removes a specific product line", () => {
    const populated = cartReducer(
      undefined,
      addItem({
        productId: "00000000-0000-4000-8000-000000000003",
        quantity: 2,
      }),
    );

    expect(
      cartReducer(
        populated,
        removeItem("00000000-0000-4000-8000-000000000003"),
      ).items,
    ).toEqual([]);
  });
});
