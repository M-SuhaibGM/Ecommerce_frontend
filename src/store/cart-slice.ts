import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { products } from "../lib/products";

export type CartLine = {
  productId: string;
  quantity: number;
};

type CartState = {
  items: CartLine[];
  hydrated: boolean;
};

const initialState: CartState = { items: [], hydrated: false };

function availableStock(productId: string) {
  return products.find((product) => product.id === productId)?.stock ?? 0;
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart(state, action: PayloadAction<CartLine[]>) {
      const quantities = new Map<string, number>();
      for (const line of action.payload) {
        const stock = availableStock(line.productId);
        if (!Number.isInteger(line.quantity) || line.quantity <= 0 || stock <= 0) {
          continue;
        }
        quantities.set(
          line.productId,
          Math.min(stock, (quantities.get(line.productId) ?? 0) + line.quantity),
        );
      }
      state.items = [...quantities].map(([productId, quantity]) => ({
        productId,
        quantity,
      }));
      state.hydrated = true;
    },
    addItem(state, action: PayloadAction<CartLine>) {
      const { productId, quantity } = action.payload;
      const stock = availableStock(productId);
      if (!Number.isInteger(quantity) || quantity <= 0 || stock <= 0) return;

      const currentItem = state.items.find(
        (item) => item.productId === productId,
      );
      if (currentItem) {
        currentItem.quantity = Math.min(stock, currentItem.quantity + quantity);
      } else {
        state.items.push({ productId, quantity: Math.min(stock, quantity) });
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

      const stock = availableStock(action.payload.productId);
      if (stock <= 0) {
        state.items = state.items.filter(
          (item) => item.productId !== action.payload.productId,
        );
        return;
      }
      const item = state.items.find(
        (entry) => entry.productId === action.payload.productId,
      );
      if (item) item.quantity = Math.min(action.payload.quantity, stock);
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
