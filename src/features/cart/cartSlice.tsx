import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CartProduct {
  id: number | string;
  title: string;
  price: string; // Price is string (e.g., "$350")
  image: string;
  quantity: number;
  stock: boolean;
  /** When set, quantity cannot exceed this (server/catalog stock). */
  stockQty?: number;
  category?: string;
  size?: string;
  color?: string;
}

const initialState = {
  productsInCart: [] as CartProduct[],
  subtotal: 0,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    // 1. Add Product
    addProductToTheCart: (state, action: PayloadAction<CartProduct>) => {
      const cap = action.payload.stockQty;
      const addQty = action.payload.quantity;
      const existingItem = state.productsInCart.find(
        (item) => String(item.id) === String(action.payload.id)
      );
      if (existingItem) {
        const merged = existingItem.quantity + addQty;
        existingItem.quantity = cap === undefined ? merged : Math.min(merged, cap);
        if (cap !== undefined) existingItem.stockQty = cap;
        if (action.payload.category) existingItem.category = action.payload.category;
      } else {
        const q = cap === undefined ? addQty : Math.min(addQty, cap);
        state.productsInCart.push({ ...action.payload, quantity: q });
      }
      // Recalculate subtotal
      state.subtotal = state.productsInCart.reduce((acc, item) => 
        acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },

    // 2. Remove Product
    removeProductFromTheCart: (state, action: PayloadAction<{ id: number | string }>) => {
      state.productsInCart = state.productsInCart.filter(
        (item) => String(item.id) !== String(action.payload.id)
      );
      state.subtotal = state.productsInCart.reduce((acc, item) => 
        acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },

    // 3. Update Quantity
    updateProductQuantity: (state, action: PayloadAction<{ id: number | string; quantity: number }>) => {
      const item = state.productsInCart.find((i) => String(i.id) === String(action.payload.id));
      if (item && action.payload.quantity > 0) {
        const cap = item.stockQty;
        const q = cap === undefined ? action.payload.quantity : Math.min(action.payload.quantity, cap);
        item.quantity = Math.max(1, q);
      }
      state.subtotal = state.productsInCart.reduce((acc, item) => 
        acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },

    // 4. Clear Cart (The Final Fix for Checkout Error)
    clearCart: (state) => {
      state.productsInCart = [];
      state.subtotal = 0;
      // Local storage se cart item remove kar dein, lekin history ko nahi cherna
      localStorage.removeItem("cart"); 
    },
  },
});

export const { 
  addProductToTheCart, 
  removeProductFromTheCart, 
  updateProductQuantity,
  clearCart // Exporting clearCart
} = cartSlice.actions;

export default cartSlice.reducer;