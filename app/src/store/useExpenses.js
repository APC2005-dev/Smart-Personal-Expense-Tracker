import { create } from "zustand";
import { api } from "../api/client";

export const useExpenses = create((set, get) => ({
  // No more hardcoded demo-user here
  month: new Date().getMonth() + 1,
  year: new Date().getFullYear(),

  expenses: [],
  forecast: null,

  setMonthYear: (month, year) => set({ month, year }),

  // Load expenses for current month/year (for dashboard, analytics, etc.)
  loadExpenses: async () => {
    try {
      const { month, year } = get();
      const { data } = await api.get("/expenses", {
        params: { month, year },
      });
      set({ expenses: data });
    } catch (e) {
      console.error("Error loading expenses", e);
    }
  },

  // Add an expense for the current user
  addExpense: async (expense) => {
    try {
      await api.post("/expenses", expense);
      await get().refreshAll();
    } catch (e) {
      console.error("Error adding expense", e);
    }
  },

  // Delete an expense by id
  deleteExpense: async (id) => {
    try {
      await api.delete(`/expenses/${id}`);
      await get().refreshAll();
    } catch (e) {
      console.error("Error deleting expense", e);
    }
  },

  // Fetch AI/linear-forecast for this user+month
  fetchForecast: async () => {
    try {
      const { month, year } = get();
      const { data } = await api.get("/forecast", {
        params: { month, year },
      });
      set({ forecast: data });
    } catch (e) {
      console.error("Error fetching forecast", e);
    }
  },

  // Unified refresh to keep dashboard/analytics/settings in sync
  refreshAll: async () => {
    await get().loadExpenses();
    await get().fetchForecast();
  },
}));
