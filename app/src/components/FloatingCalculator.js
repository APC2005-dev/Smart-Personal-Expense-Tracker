import React, { useState } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useTheme } from "../context/ThemeContext";

export default function FloatingCalculator({ onResult }) {
  const [open, setOpen] = useState(false);
  const [expr, setExpr] = useState("");
  const { theme } = useTheme();

  const rows = [
    ["7", "8", "9", "/"],
    ["4", "5", "6", "*"],
    ["1", "2", "3", "-"],
    ["AC", "0", ".", "+"],
    ["=", "⌫"],
  ];

  const calc = () => {
    try {
      const val = Function('"use strict";return (' + expr + ")")();
      if (!isNaN(val)) {
        onResult?.(val);
        setExpr(String(val));
      }
    } catch {
      // ignore invalid expression
    }
  };

  const handleKey = (k) => {
    if (k === "AC") {
      setExpr("");
    } else if (k === "⌫") {
      setExpr((prev) => prev.slice(0, -1));
    } else if (k === "=") {
      calc();
    } else {
      setExpr((prev) => prev + k);
    }
  };

  const styles = createStyles(theme);

  return (
    <>
      {open && (
        <View style={styles.panel}>
          {/* Display */}
          <View style={styles.display}>
            <Text style={styles.displayText}>{expr || "0"}</Text>
          </View>

          {/* Keys */}
          <View style={styles.keysContainer}>
            {rows.slice(0, 4).map((row, idx) => (
              <View key={idx} style={styles.row}>
                {row.map((k) => (
                  <Pressable
                    key={k}
                    onPress={() => handleKey(k)}
                    style={({ pressed }) => [
                      styles.key,
                      isOperator(k) && styles.keyOperator,
                      k === "AC" && styles.keyClear,
                      pressed && styles.keyPressed,
                    ]}
                  >
                    <Text style={styles.keyText}>{k}</Text>
                  </Pressable>
                ))}
              </View>
            ))}
            <View style={styles.row}>
              <Pressable
                onPress={() => handleKey("=")}
                style={({ pressed }) => [
                  styles.key,
                  styles.keyEquals,
                  pressed && styles.keyPressed,
                ]}
              >
                <Text style={styles.keyText}>=</Text>
              </Pressable>
              <Pressable
                onPress={() => handleKey("⌫")}
                style={({ pressed }) => [
                  styles.key,
                  styles.keyBackspace,
                  pressed && styles.keyPressed,
                ]}
              >
                <Text style={styles.keyText}>⌫</Text>
              </Pressable>
            </View>
          </View>
        </View>
      )}

      {/* FAB toggle */}
      <Pressable
        onPress={() => setOpen((o) => !o)}
        style={({ pressed }) => [
          styles.fab,
          pressed && { transform: [{ scale: 0.95 }] },
        ]}
      >
        <Text style={styles.fabIcon}>{open ? "✕" : "🧮"}</Text>
      </Pressable>
    </>
  );
}

const isOperator = (k) => ["/", "*", "-", "+"].includes(k);

const createStyles = (theme) =>
  StyleSheet.create({
    panel: {
      position: "absolute",
      right: 16,
      bottom: 88,
      width: 260,
      borderRadius: 20,
      padding: 12,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 8,
    },
    display: {
      paddingVertical: 8,
      paddingHorizontal: 8,
      borderRadius: 12,
      backgroundColor:
        theme.mode === "dark" ? "#020617" : "#e5e7eb",
      marginBottom: 10,
      alignItems: "flex-end",
      justifyContent: "center",
      minHeight: 40,
    },
    displayText: {
      fontSize: 20,
      fontWeight: "600",
      color: theme.text,
    },
    keysContainer: {
      marginTop: 4,
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 6,
    },
    key: {
      flex: 1,
      marginHorizontal: 3,
      paddingVertical: 10,
      borderRadius: 999,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor:
        theme.mode === "dark" ? "#111827" : "#e5e7eb", // solid in light mode
    },
    keyOperator: {
      backgroundColor:
        theme.mode === "dark" ? "#1f2937" : "#dbeafe", // bluish in light mode
    },
    keyClear: {
      backgroundColor:
        theme.mode === "dark"
          ? "rgba(239,68,68,0.28)"
          : "#fee2e2",
    },
    keyEquals: {
      flex: 2,
      backgroundColor: theme.accent,
    },
    keyBackspace: {
      flex: 1,
      backgroundColor:
        theme.mode === "dark" ? "#1f2933" : "#e5e7eb",
    },
    keyPressed: {
      opacity: 0.85,
    },
    keyText: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.mode === "dark" ? "#f9fafb" : "#111827",
    },
    fab: {
      position: "absolute",
      right: 16,
      bottom: 24,
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: theme.accent,
      alignItems: "center",
      justifyContent: "center",
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.25,
      shadowRadius: 5,
      elevation: 6,
    },
    fabIcon: {
      fontSize: 24,
      color: "#ffffff",
    },
  });

