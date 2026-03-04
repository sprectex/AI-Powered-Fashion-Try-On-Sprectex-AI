import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CartProduct {
  id: number;
  title: string;
  price: string;
  image: string;
  amount: number; 
  category?: string; // Yeh line add karein (optional mark ke sath)
  quantity: number;
  stock: boolean;
  color?: string;
  size?: string;
}

// 2. Initial State
const initialState = {
  productsInCart: [] as CartProduct[],
  subtotal: 0,
};

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addProductToTheCart: (state, action: PayloadAction<any>) => {
      const product = action.payload;
      const existingItem = state.productsInCart.find(item => item.id === product.id);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.productsInCart.push({ ...product, quantity: 1, stock: true });
      }
      state.subtotal = state.productsInCart.reduce((acc, item) => acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },
    removeProductFromTheCart: (state, action: PayloadAction<{ id: number }>) => {
      state.productsInCart = state.productsInCart.filter(item => item.id !== action.payload.id);
      state.subtotal = state.productsInCart.reduce((acc, item) => acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },
    updateProductQuantity: (state, action: PayloadAction<{ id: number; quantity: number }>) => {
      const item = state.productsInCart.find(item => item.id === action.payload.id);
      if (item && action.payload.quantity > 0) {
        item.quantity = action.payload.quantity;
      }
      state.subtotal = state.productsInCart.reduce((acc, item) => acc + (parseFloat(item.price.replace("$", "")) * item.quantity), 0);
    },
  },
});

export const { addProductToTheCart, removeProductFromTheCart, updateProductQuantity } = cartSlice.actions;
export default cartSlice.reducer; // <--- MUST BE DEFAULT