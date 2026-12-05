import { describe, expect, it } from "vitest";
import { products } from "../lib/products";
import cartReducer, {
  addItem,
  hydrateCart,
  removeItem,
  setQuantity,
} from "./cart-slice";

describe("cart reducer", () => {
  it("increments an existing product line instead of duplicating it", () => {
    const first = cartReducer(
      undefined,
      addItem({
        product: products[0],
        quantity: 1,
      }),
    );
    const next = cartReducer(
      first,
      addItem({
        product: products[0],
        quantity: 2,
      }),
    );

    expect(next.items).toEqual([
      {
        productId: products[0].id,
        product: products[0],
        quantity: 3,
      },
    ]);
  });

  it("removes a line when its quantity is set to zero", () => {
    const populated = cartReducer(
      undefined,
      addItem({
        product: products[1],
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

  it("caps added and updated quantities at available stock", () => {
    const product = products[4];
    const productId = product.id;
    const populated = cartReducer(
      undefined,
      addItem({ product, quantity: 3 }),
    );
    const added = cartReducer(populated, addItem({ product, quantity: 5 }));
    const updated = cartReducer(
      added,
      setQuantity({ productId, quantity: 20 }),
    );

    expect(updated.items).toEqual([{ productId, product, quantity: 4 }]);
  });

  it("caps restored cart quantities and ignores unavailable products", () => {
    const productId = products[4].id;
    const restored = cartReducer(
      undefined,
      hydrateCart([
        { productId, quantity: 10 },
        { productId: "unknown-product", quantity: 1 },
      ]),
    );

    expect(restored.items).toEqual([
      { productId, product: products[4], quantity: 4 },
    ]);
  });

  it("adds and restores products that are not in the built-in catalog", () => {
    const product = {
      ...products[0],
      id: "created-product",
      slug: "created-product",
      stock: 3,
    };
    const added = cartReducer(
      undefined,
      addItem({ product, quantity: 2 }),
    );
    const restored = cartReducer(
      undefined,
      hydrateCart(added.items),
    );

    expect(restored.items).toEqual([
      { productId: product.id, product, quantity: 2 },
    ]);
  });

  it("removes a specific product line", () => {
    const populated = cartReducer(
      undefined,
      addItem({
        product: products[2],
        quantity: 2,
      }),
    );

    expect(
      cartReducer(
        populated,
        removeItem(products[2].id),
      ).items,
    ).toEqual([]);
  });
});
