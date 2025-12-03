import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useExpenses } from "../store/useExpenses";
import FloatingCalculator from "../components/FloatingCalculator";
import { useTheme } from "../context/ThemeContext";

export default function AddExpense() {
  const { addExpense, month, year } = useExpenses();
  const { theme } = useTheme();

  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  const day = new Date().getDate();

  const styles = createStyles(theme);

  const save = async () => {
    console.log("Saving expense:", { amount, note, day, month, year });
    if (!amount) return;
    try {
      await addExpense({
        amount: Number(amount),
        note,
        day,
        month,
        year,
      });
      console.log("Expense added successfully");
      setAmount("");
      setNote("");
    } catch (err) {
      console.error("Error adding expense:", err.message);
      console.log("Axios config:", err.config);
      console.log("Axios response:", err.response);
    }

  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Add Expense</Text>
          <Text style={styles.subtitle}>
            {`Day ${day}, ${new Date(year, month - 1, day).toLocaleString(
              "default",
              { month: "long", year: "numeric" }
            )}`}
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Amount (₹)</Text>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              keyboardType="numeric"
              placeholder="Enter amount"
              placeholderTextColor={theme.muted}
              style={styles.input}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Note</Text>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="Note (e.g., Zomato, Uber, Groceries)"
              placeholderTextColor={theme.muted}
              style={[styles.input, styles.noteInput]}
              multiline
            />
          </View>

          <Pressable
            onPress={save}
            style={({ pressed }) => [
              styles.button,
              pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
            ]}
          >
            <Text style={styles.buttonText}>Save</Text>
          </Pressable>

          <Text style={styles.helper}>
            Tip: Use the floating calculator to quickly compute split bills or
            totals, then tap send to autofill the amount.
          </Text>
        </ScrollView>

        {/* Floating Calculator anchored above bottom */}
        <FloatingCalculator onResult={(v) => setAmount(String(v))} />
      </KeyboardAvoidingView>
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
      flexGrow: 1,
      padding: 16,
      paddingBottom: 32,
    },
    title: {
      fontSize: 24,
      fontWeight: "800",
      color: theme.text,
      marginBottom: 4,
    },
    subtitle: {
      color: theme.muted,
      marginBottom: 16,
    },
    fieldGroup: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: "600",
      color: theme.text,
      marginBottom: 6,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      color: theme.text,
      backgroundColor: theme.card,
      fontSize: 16,
    },
    noteInput: {
      minHeight: 80,
      textAlignVertical: "top",
    },
    button: {
      backgroundColor: theme.accent,
      paddingVertical: 14,
      borderRadius: 999,
      alignItems: "center",
      marginTop: 8,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 3,
    },
    buttonText: {
      color: "#ffffff",
      fontWeight: "700",
      fontSize: 16,
    },
    helper: {
      marginTop: 12,
      fontSize: 12,
      color: theme.muted,
    },
  });
