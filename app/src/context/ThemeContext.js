import React, { createContext, useContext, useState, useMemo } from "react";

// 🎨 define palettes
const lightTheme = {
  mode: "light",
  background: "#f9fafb",
  text: "#111827",
  card: "#ffffff",
  border: "#e5e7eb",
  muted: "#6b7280",
  accent: "#2563eb",
  danger: "#b91c1c",
};

const darkTheme = {
  mode: "dark",
  background: "#0f172a",
  text: "#f9fafb",
  card: "#111827",
  border: "#1f2937",
  muted: "#9ca3af",
  accent: "#3b82f6",
  danger: "#f97316",
};

const ThemeContext = createContext({
  theme: darkTheme,
  mode: "dark",
  toggleTheme: () => {},
});

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState("dark"); // default

  const theme = useMemo(
    () => (mode === "light" ? lightTheme : darkTheme),
    [mode]
  );

  const toggleTheme = () =>
    setMode((prev) => (prev === "light" ? "dark" : "light"));

  return (
    <ThemeContext.Provider value={{ theme, mode, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
