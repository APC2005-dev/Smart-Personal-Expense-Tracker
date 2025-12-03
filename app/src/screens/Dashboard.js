import React, { useEffect, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  FlatList,
  Pressable,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useExpenses } from "../store/useExpenses";
import { useTheme } from "../context/ThemeContext";
import { api } from "../api/client";

export default function Dashboard({navigation}) {
  const {
    loadExpenses,
    fetchForecast,
    forecast,
    expenses,
    month,
    year,
  } = useExpenses();

  console.log("Dashboard expenses:", expenses);

  const { theme, mode, toggleTheme } = useTheme();

  const refreshAll = async () => {
    try {
      await loadExpenses();
      await fetchForecast();
    } catch (e) {
      console.log("Refresh error:", e);
    }
  };

  useEffect(() => {
    (async () => {
      await refreshAll();
    })();
  }, []);

    const renderExpense = ({ item }) => {
    const onDelete = () => {
      Alert.alert("Delete expense", "Are you sure?", [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await api.delete(`/expenses/${item.id}`);
              await refreshAll(); // 🔄 reload dashboard stats + forecast
            } catch (e) {
              console.log("Error deleting expense:", e);
            }
          },
        },
      ]);
    };

    return (
      <View style={styles.expenseRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.expenseNote}>{item.note || "No note"}</Text>
          <Text style={styles.expenseMeta}>
            Day {item.day}/{item.month}/{item.year}
          </Text>
        </View>

        <View style={styles.expenseRight}>
          <Text style={styles.expenseAmount}>₹{item.amount}</Text>

          <Pressable
            onPress={onDelete}
            style={({ pressed }) => [
              styles.deleteBadge,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={styles.deleteText}>Delete</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const monthLabel = useMemo(
    () =>
      new Date(year, month - 1, 1).toLocaleString("default", {
        month: "long",
        year: "numeric",
      }),
    [month, year]
  );

  const totalTransactions = expenses?.length ?? 0;

  const avgPerTxn = useMemo(() => {
    if (!expenses || !expenses.length) return 0;
    const sum = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    return sum / expenses.length;
  }, [expenses]);

  const recentExpenses = useMemo(
    () => (expenses || []).slice(0, 5),
    [expenses]
  );

  const ready = forecast?.ready;
  const spentSoFar = Math.round(forecast?.spentSoFar || 0);
  const predictedTotal = Math.round(forecast?.predictedTotal || 0);
  const budgetAmount =
    forecast?.budgetAmount != null ? Math.round(forecast.budgetAmount) : null;
  const budgetDelta =
    forecast?.budgetDelta != null ? Math.round(forecast.budgetDelta) : null;
  const suggestedDaily = Math.round(forecast?.suggestedDailyLimit || 0);
  const remainingDays = forecast?.remainingDays ?? null;

  const status = forecast?.budgetStatus || "NO_BUDGET";
  const statusConfig = {
    NO_BUDGET: {
      label: "No Budget Set",
      bg: theme.border,
      color: theme.text,
    },
    ON_TRACK: {
      label: "On Track",
      bg: "#22c55e33",
      color: "#22c55e",
    },
    AT_RISK: {
      label: "At Risk",
      bg: "#eab30833",
      color: "#eab308",
    },
    OVER_BUDGET: {
      label: "Over Budget",
      bg: "#ef444433",
      color: "#ef4444",
    },
  }[status];

  const styles = createStyles(theme); // 👈 dynamic styles

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>Dashboard</Text>
            <Text style={styles.subtitle}>{monthLabel}</Text>
          </View>

          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View
              style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}
            >
              <Text style={[styles.statusText, { color: statusConfig.color }]}>
                {statusConfig.label}
              </Text>
            </View>

            {/* 🌙 / ☀️ theme toggle */}
            <Pressable onPress={toggleTheme} style={styles.toggle}>
              <Text style={styles.toggleText}>
                {mode === "dark" ? "☀️" : "🌙"}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Summary cards */}
        <View style={styles.cardRow}>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Spent so far</Text>
            <Text style={styles.cardValue}>₹{spentSoFar}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Predicted total</Text>
            <Text style={styles.cardValue}>₹{predictedTotal}</Text>
          </View>
        </View>

        <View style={styles.cardRow}>
          <View style={styles.card}>
            <Text style={styles.cardLabel}>Budget</Text>
            <Text style={styles.cardValue}>
              {budgetAmount != null ? `₹${budgetAmount}` : "Not set"}
            </Text>
            {budgetAmount != null && budgetDelta != null && (
              <Text
                style={[
                  styles.deltaText,
                  { color: budgetDelta >= 0 ? "#22c55e" : "#ef4444" },
                ]}
              >
                {budgetDelta >= 0
                  ? `₹${budgetDelta} under budget`
                  : `₹${Math.abs(budgetDelta)} over budget`}
              </Text>
            )}
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Next daily limit</Text>
            <Text style={styles.cardValue}>
              {suggestedDaily > 0 ? `₹${suggestedDaily}` : "—"}
            </Text>
            {remainingDays != null && (
              <Text style={styles.smallMuted}>
                for next {remainingDays} day(s)
              </Text>
            )}
          </View>
        </View>

        {/* Insight */}
        <View style={styles.insightBox}>
          <Text style={styles.insightTitle}>Insight</Text>
          {forecast ? (
            <Text style={styles.insightText}>
              {forecast.budgetMessage ||
                "Prediction is based on your current spending. Add more data to improve accuracy."}
            </Text>
          ) : (
            <Text style={styles.insightText}>
              Add your first expense to start getting predictions and insights.
            </Text>
          )}
        </View>

        {/* Stats */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>This month at a glance</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Transactions</Text>
              <Text style={styles.statValue}>{totalTransactions}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Avg / transaction</Text>
              <Text style={styles.statValue}>
                ₹{Math.round(avgPerTxn || 0)}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Days in month</Text>
              <Text style={styles.statValue}>
                {forecast?.daysInMonth ?? new Date(year, month, 0).getDate()}
              </Text>
            </View>
          </View>
        </View>

        {/* Recent expenses */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent expenses</Text>
          <Pressable
            onPress={() => navigation.navigate("All Expenses")}
            style={{ marginTop: 4 }}
          >
            <Text style={{ color: theme.accent, fontWeight: "600" }}>
              See All Expenses
            </Text>
          </Pressable>

          <Pressable
            onPress={() => navigation.navigate("Set Budget")}
            style={{ marginTop: 8 }}
          >
            <Text style={{ color: theme.accent, fontWeight: "600" }}>
              Set Monthly Budget
            </Text>
          </Pressable>

          {recentExpenses.length === 0 ? (
            <Text style={styles.smallMuted}>
              No expenses yet. Add one from the "Add" tab.
            </Text>
          ) : (
            <FlatList
              data={recentExpenses}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              renderItem={renderExpense}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// 🔧 dynamic styles based on theme
const createStyles = (theme) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.background,
    },
    container: {
      padding: 16,
      paddingBottom: 32,
    },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    title: {
      fontSize: 24,
      fontWeight: "800",
      color: theme.text,
    },
    subtitle: {
      color: theme.muted,
      marginTop: 2,
    },
    statusBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    statusText: {
      fontSize: 12,
      fontWeight: "600",
    },
    toggle: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.card,
    },
    toggleText: {
      fontSize: 14,
    },
    cardRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 12,
    },
    card: {
      flex: 1,
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 12,
      borderWidth: 1,
      borderColor: theme.border,
    },
    cardLabel: {
      fontSize: 12,
      color: theme.muted,
      marginBottom: 4,
    },
    cardValue: {
      fontSize: 20,
      fontWeight: "700",
      color: theme.text,
    },
    deltaText: {
      marginTop: 4,
      fontSize: 12,
      fontWeight: "500",
    },
    smallMuted: {
      marginTop: 4,
      fontSize: 12,
      color: theme.muted,
    },
    insightBox: {
      marginTop: 8,
      marginBottom: 16,
      padding: 12,
      borderRadius: 16,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
    },
    insightTitle: {
      fontSize: 14,
      fontWeight: "700",
      color: theme.text,
      marginBottom: 4,
    },
    insightText: {
      fontSize: 13,
      color: theme.muted,
    },
    section: {
      marginBottom: 16,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.text,
      marginBottom: 8,
    },
    statsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      backgroundColor: theme.card,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: theme.border,
    },
    statItem: {
      flex: 1,
      alignItems: "center",
    },
    statLabel: {
      fontSize: 11,
      color: theme.muted,
      marginBottom: 2,
    },
    statValue: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.text,
    },
        expenseRow: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    expenseNote: {
      color: theme.text,
      fontSize: 14,
      fontWeight: "500",
    },
    expenseMeta: {
      fontSize: 12,
      color: theme.muted,
      marginTop: 2,
    },
    expenseAmount: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.accent,
      marginLeft: 8,
    },
    expenseRight: {
      alignItems: "flex-end",
      gap: 4,
      marginLeft: 8,
    },
    deleteBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: "#ef4444",
    },
    deleteText: {
      color: "#ef4444",
      fontSize: 12,
      fontWeight: "600",
    },

  });
