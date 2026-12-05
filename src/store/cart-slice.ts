import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { isProduct, products, type Product } from "../lib/products";

export type CartLine = {
  productId: string;
  quantity: number;
  product: Product;
};

export type PersistedCartLine = {
  productId: string;
  quantity: number;
  product?: Product;
};

type CartState = {
  items: CartLine[];
  hydrated: boolean;
};

const initialState: CartState = { items: [], hydrated: false };

function findProduct(productId: string) {
  return products.find((product) => product.id === productId);
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart(state, action: PayloadAction<PersistedCartLine[]>) {
      const lines = new Map<string, CartLine>();
      for (const line of action.payload) {
        const product =
          isProduct(line.product) && line.product.id === line.productId
            ? line.product
            : findProduct(line.productId);
        if (
          !product ||
          !Number.isInteger(line.quantity) ||
          line.quantity <= 0 ||
          product.stock <= 0
        ) {
          continue;
        }
        const existing = lines.get(line.productId);
        lines.set(line.productId, {
          productId: line.productId,
          product,
          quantity: Math.min(
            product.stock,
            (existing?.quantity ?? 0) + line.quantity,
          ),
        });
      }
      state.items = [...lines.values()];
      state.hydrated = true;
    },
    addItem(
      state,
      action: PayloadAction<{ product: Product; quantity: number }>,
    ) {
      const { product, quantity } = action.payload;
      if (!Number.isInteger(quantity) || quantity <= 0 || product.stock <= 0) {
        return;
      }

      const currentItem = state.items.find(
        (item) => item.productId === product.id,
      );
      if (currentItem) {
        currentItem.product = product;
        currentItem.quantity = Math.min(
          product.stock,
          currentItem.quantity + quantity,
        );
      } else {
        state.items.push({
          productId: product.id,
          product,
          quantity: Math.min(product.stock, quantity),
        });
      }
    },
    setQuantity(
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) {
      if (!Number.isInteger(action.payload.quantity)) return;
      if (action.payload.quantity <= 0) {
        state.items = state.items.filter(
          (item) => item.productId !== action.payload.productId,
        );
        return;
      }

      const item = state.items.find(
        (entry) => entry.productId === action.payload.productId,
      );
      if (!item || item.product.stock <= 0) {
        state.items = state.items.filter(
          (item) => item.productId !== action.payload.productId,
        );
        return;
      }
      item.quantity = Math.min(action.payload.quantity, item.product.stock);
    },
    removeItem(state, action: PayloadAction<string>) {
      state.items = state.items.filter(
        (item) => item.productId !== action.payload,
      );
    },
    clearCart(state) {
      state.items = [];
    },
  },
});

export const { addItem, clearCart, hydrateCart, removeItem, setQuantity } =
  cartSlice.actions;
export default cartSlice.reducer;
