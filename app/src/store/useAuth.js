import { create } from "zustand";
import { api, setAuthToken } from "../api/client";

export const useAuth = create((set) => ({
  user: null,
  token: null,
  loading: false,
  error: null,

  register: async (email, password, name) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post("/auth/register", {
        email,
        password,
        name,
      });
      setAuthToken(data.token);
      set({
        user: data.user,
        token: data.token,
        loading: false,
        error: null,
      });
    } catch (err) {
      console.log("Register error", err?.response?.data || err.message);
      set({
        error: err?.response?.data?.error || "Failed to register",
        loading: false,
      });
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data } = await api.post("/auth/login", {
        email,
        password,
      });
      setAuthToken(data.token);
      set({
        user: data.user,
        token: data.token,
        loading: false,
        error: null,
      });
    } catch (err) {
      console.log("Login error", err?.response?.data || err.message);
      set({
        error: err?.response?.data?.error || "Failed to login",
        loading: false,
      });
    }
  },

  logout: () => {
    setAuthToken(null);
    set({ user: null, token: null, error: null });
  },

  deleteAccount: async () => {
    set({ loading: true, error: null });
    try {
      await api.delete("/account");
      // Clear auth state
      setAuthToken(null);
      set({ user: null, token: null, loading: false, error: null });
    } catch (err) {
      console.log("Delete account error", err?.response?.data || err.message);
      set({
        error: err?.response?.data?.error || "Failed to delete account",
        loading: false,
      });
    }
  },
}));
