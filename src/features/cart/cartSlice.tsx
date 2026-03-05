import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CartProduct {
  id: number;
  title: string;
  price: string;
  image: string;
  quantity: number;
  stock: boolean;
  category?: string;
  color?: string;
  size?: string;
}

const initialState = {
  productsInCart: [] as CartProduct[],
  subtotal: 0,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addProductToTheCart: (state, action: PayloadAction<CartProduct>) => {
      const existingItem = state.productsInCart.find(item => item.id === action.payload.id);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.productsInCart.push({ ...action.payload, quantity: 1 });
      }
      state.subtotal = state.productsInCart.reduce((acc, item) => 
        acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },
    removeProductFromTheCart: (state, action: PayloadAction<{ id: number }>) => {
      state.productsInCart = state.productsInCart.filter(item => item.id !== action.payload.id);
      state.subtotal = state.productsInCart.reduce((acc, item) => 
        acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },
    updateProductQuantity: (state, action: PayloadAction<{ id: number; quantity: number }>) => {
      const item = state.productsInCart.find(item => item.id === action.payload.id);
      if (item && action.payload.quantity > 0) {
        item.quantity = action.payload.quantity;
      }
      state.subtotal = state.productsInCart.reduce((acc, item) => 
        acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },
  },
});

export const { addProductToTheCart, removeProductFromTheCart, updateProductQuantity } = cartSlice.actions;
export default cartSlice.reducer;