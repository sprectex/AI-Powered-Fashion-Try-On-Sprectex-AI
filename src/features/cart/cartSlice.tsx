import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CartProduct {
  id: number;
  title: string;
  price: string; // Price is string (e.g., "$350")
  image: string;
  quantity: number;
  stock: boolean;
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
      const existingItem = state.productsInCart.find(item => item.id === action.payload.id);
      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
      } else {
        state.productsInCart.push(action.payload);
      }
      // Recalculate subtotal
      state.subtotal = state.productsInCart.reduce((acc, item) => 
        acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },

    // 2. Remove Product
    removeProductFromTheCart: (state, action: PayloadAction<{ id: number }>) => {
      state.productsInCart = state.productsInCart.filter(item => item.id !== action.payload.id);
      state.subtotal = state.productsInCart.reduce((acc, item) => 
        acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },

    // 3. Update Quantity
    updateProductQuantity: (state, action: PayloadAction<{ id: number; quantity: number }>) => {
      const item = state.productsInCart.find(item => item.id === action.payload.id);
      if (item && action.payload.quantity > 0) {
        item.quantity = action.payload.quantity;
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