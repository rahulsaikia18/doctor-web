// src/redux/slices/uiSlice.js
import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    theme: localStorage.getItem('theme') || 'light',
    loading: false,
    notification: null,
    prescriptionModalOpen: false
  },
  reducers: {
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setTheme: (state, action) => {
      state.theme = action.payload;
      localStorage.setItem('theme', action.payload);
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setNotification: (state, action) => {
      state.notification = action.payload;
    },
    clearNotification: (state) => {
      state.notification = null;
    },
    togglePrescriptionModal: (state, action) => {
      state.prescriptionModalOpen = action.payload !== undefined ? action.payload : !state.prescriptionModalOpen;
    }
  }
});

export const { toggleSidebar, setTheme, setLoading, setNotification, clearNotification, togglePrescriptionModal } = uiSlice.actions;
export default uiSlice.reducer;