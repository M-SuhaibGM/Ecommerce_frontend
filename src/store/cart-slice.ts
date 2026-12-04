import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type CartLine = {
  productId: string;
  quantity: number;
};

type CartState = {
  items: CartLine[];
  hydrated: boolean;
};

const initialState: CartState = { items: [], hydrated: false };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    hydrateCart(state, action: PayloadAction<CartLine[]>) {
      state.items = action.payload;
      state.hydrated = true;
    },
    addItem(state, action: PayloadAction<CartLine>) {
      const currentItem = state.items.find(
        (item) => item.productId === action.payload.productId,
      );
      if (currentItem) currentItem.quantity += action.payload.quantity;
      else state.items.push(action.payload);
    },
    setQuantity(
      state,
      action: PayloadAction<{ productId: string; quantity: number }>,
    ) {
      if (action.payload.quantity <= 0) {
        state.items = state.items.filter(
          (item) => item.productId !== action.payload.productId,
        );
        return;
      }

      const item = state.items.find(
        (entry) => entry.productId === action.payload.productId,
      );
      if (item) item.quantity = action.payload.quantity;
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
