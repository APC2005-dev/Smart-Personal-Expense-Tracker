import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { View, Text, TextInput, Pressable, StyleSheet, Alert } from "react-native";
import { api } from "../api/client";
import { useTheme } from "../context/ThemeContext";
import { useExpenses } from "../store/useExpenses";

export default function SetBudgetScreen() {
  const { theme } = useTheme();
  const { month, year, refreshAll, forecast } = useExpenses();
  const [amount, setAmount] = useState("");
  const [currentBudget, setCurrentBudget] = useState(null);

  const styles = createStyles(theme);

  useEffect(() => {
    loadExisting();
  }, [month, year]);

  const loadExisting = async () => {
    try {
      const { data } = await api.get("/budget", {
        params: { month, year },
      });
      if (data && data.amount) {
        setCurrentBudget(Number(data.amount));
        setAmount(String(Number(data.amount)));
      } else {
        setCurrentBudget(null);
        setAmount("");
      }
    } catch (e) {
      console.log("Error loading budget", e);
    }
  };

  const saveBudget = async () => {
    if (!amount || isNaN(Number(amount))) {
      return Alert.alert("Invalid amount", "Please enter a valid number.");
    }

    try {
      const numeric = Number(amount);
      await api.post("/budget", {
        amount: numeric,
        month,
        year,
      });

      setCurrentBudget(numeric);

      // 🔄 immediately refresh forecast / dashboard state
      await refreshAll?.(); // use the same function you use after adding an expense

      Alert.alert("Budget Saved", `₹${numeric} set for ${month}/${year}.`);
    } catch (e) {
      console.log("Error saving budget", e);
      Alert.alert("Error", "Failed to save budget.");
    }
  };

  const monthLabel = new Date(year, month - 1, 1).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>Set Monthly Budget</Text>
        <Text style={styles.subtitle}>{monthLabel}</Text>

        <TextInput
          placeholder="Enter budget amount (₹)"
          placeholderTextColor={theme.muted}
          value={amount}
          onChangeText={setAmount}
          keyboardType="numeric"
          style={styles.input}
        />

        {currentBudget != null && (
          <Text style={styles.infoText}>
            Currently: ₹{currentBudget} set for {monthLabel}
          </Text>
        )}

        {amount && (
          <Text style={styles.infoText}>
            Will set: ₹{amount} for {monthLabel}
          </Text>
        )}

        <Pressable
          style={({ pressed }) => [
            styles.button,
            pressed && { opacity: 0.9, transform: [{ scale: 0.98 }] },
          ]}
          onPress={saveBudget}
        >
          <Text style={styles.buttonText}>Save Budget</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.background,
    },
    container: {
      flex: 1,
      padding: 16,
    },
    title: {
      fontSize: 22,
      fontWeight: "700",
      color: theme.text,
    },
    subtitle: {
      color: theme.muted,
      marginBottom: 20,
      marginTop: 4,
    },
    input: {
      backgroundColor: theme.card,
      padding: 12,
      borderRadius: 8,
      color: theme.text,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    infoText: {
      color: theme.muted,
      marginBottom: 8,
      fontSize: 13,
    },
    button: {
      marginTop: 8,
      padding: 12,
      borderRadius: 10,
      backgroundColor: theme.accent,
      alignItems: "center",
    },
    buttonText: {
      color: "white",
      fontWeight: "700",
      fontSize: 15,
    },
  });
