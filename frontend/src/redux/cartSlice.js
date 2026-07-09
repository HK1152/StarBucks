import { createSlice } from "@reduxjs/toolkit";


const cartSlice = createSlice({
  name: "cart",
  initialState: { items: [] },
  reducers: {
    setCart: (state, action) => {
      state.items = action.payload;
    },

    addToCart: (state, action) => {
      const incoming = action.payload;
      const existing = state.items.find(i => i.product?._id === incoming.product?._id);
      if (existing) {
        existing.quantity += incoming.quantity || 1;
      } else {
        state.items.push(incoming);
      }
    },

    updateQuantity: (state, action) => {
      const { itemId, quantity } = action.payload;
      const item = state.items.find(i => i._id === itemId);
      if (item) item.quantity = quantity;
    },

    removeFromCart: (state, action) => {
      state.items = state.items.filter(i => i._id !== action.payload);
    },

    clearCart: (state) => {
      state.items = [];
    },
  },
});

export const { setCart, addToCart, updateQuantity, removeFromCart, clearCart } = cartSlice.actions;

export const selectCartItems = (state) => state.cart.items;
export const selectCartCount = (state) => state.cart.items.length;
export const selectCartTotal = (state) =>
  state.cart.items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
export const selectIsInCart  = (productId) => (state) =>
  state.cart.items.some(i => i.product?._id === productId);

export default cartSlice.reducer;
