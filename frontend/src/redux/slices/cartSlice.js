import { createSlice } from '@reduxjs/toolkit';

const loadCartState = () => {
  try {
    const serializedState = localStorage.getItem('cart');
    if (serializedState === null) {
      return { items: [], total: 0 };
    }
    const parsed = JSON.parse(serializedState);
    if (!parsed || !Array.isArray(parsed.items)) {
      return { items: [], total: 0 };
    }
    return { items: parsed.items, total: Number(parsed.total) || 0 };
  } catch {
    return { items: [], total: 0 };
  }
};

const saveCartState = (state) => {
  try {
    const serializedState = JSON.stringify(state);
    localStorage.setItem('cart', serializedState);
  } catch {
    // Ignore storage quota or serialization errors
  }
};

const initialState = loadCartState();

const calculateTotal = (items) => {
  return items.reduce((total, item) => {
    const priceNum = Number(String(item.price || 0).replace(/[^0-9.-]+/g, "")) || 0;
    return total + priceNum * (item.quantity || 1);
  }, 0);
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action) => {
      const { id, type, name, price, image } = action.payload;
      const existingItem = state.items.find((item) => item.id === id && item.type === type);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({ id, type, name, price, image, quantity: 1 });
      }

      state.total = calculateTotal(state.items);
      saveCartState(state);
    },
    removeFromCart: (state, action) => {
      const { id, type } = action.payload;
      state.items = state.items.filter((item) => !(item.id === id && item.type === type));
      state.total = calculateTotal(state.items);
      saveCartState(state);
    },
    updateQuantity: (state, action) => {
      const { id, type, quantity } = action.payload;
      const existingItem = state.items.find((item) => item.id === id && item.type === type);

      if (existingItem && quantity > 0) {
        existingItem.quantity = quantity;
      }

      state.total = calculateTotal(state.items);
      saveCartState(state);
    },
    clearCart: (state) => {
      state.items = [];
      state.total = 0;
      saveCartState(state);
    }
  }
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;

export default cartSlice.reducer;
