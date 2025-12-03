import React, { useState, useCallback } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  Alert,
  Modal,
  ActivityIndicator,
} from "react-native";
import { api } from "../api/client";
import { useTheme } from "../context/ThemeContext";
import { useExpenses } from "../store/useExpenses";
import { useFocusEffect } from "@react-navigation/native";

const MONTHS = [
  { value: 1, label: "Jan" },
  { value: 2, label: "Feb" },
  { value: 3, label: "Mar" },
  { value: 4, label: "Apr" },
  { value: 5, label: "May" },
  { value: 6, label: "Jun" },
  { value: 7, label: "Jul" },
  { value: 8, label: "Aug" },
  { value: 9, label: "Sep" },
  { value: 10, label: "Oct" },
  { value: 11, label: "Nov" },
  { value: 12, label: "Dec" },
];

export default function AllExpensesScreen() {
  const { theme } = useTheme();
  const { month, year, expenses, loadExpenses, refreshAll } = useExpenses();

  const [historyVisible, setHistoryVisible] = useState(false);
  const [historyMonth, setHistoryMonth] = useState(month);
  const [historyYear, setHistoryYear] = useState(year);
  const [historyList, setHistoryList] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const styles = createStyles(theme);

  // 🔄 Always keep current month list in sync with backend
  useFocusEffect(
    useCallback(() => {
      loadExpenses();
    }, [month, year])
  );

  const deleteExpense = (id) => {
    Alert.alert("Delete expense", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          try {
            await api.delete(`/expenses/${id}`);
            await refreshAll(); // dashboard + this screen refresh
          } catch (e) {
            console.log("Error deleting expense", e);
          }
        },
      },
    ]);
  };

  const renderExpenseRow = ({ item }) => (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Text style={styles.note}>{item.note || "No note"}</Text>
        <Text style={styles.meta}>Day {item.day}</Text>
      </View>
      <View style={styles.rightSide}>
        <Text style={styles.amount}>₹{item.amount}</Text>
        <Pressable
          onPress={() => deleteExpense(item.id)}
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

  // ---------- History logic ----------
  const openHistoryModal = () => {
    // start with previous month by default if you want
    setHistoryMonth(month);
    setHistoryYear(year);
    setHistoryVisible(true);
    loadHistory(month, year);
  };

  const loadHistory = async (m, y) => {
    try {
      setHistoryLoading(true);
      const { data } = await api.get("/expenses", {
        params: { month: m, year: y },
      });
      setHistoryList(data);
    } catch (e) {
      console.log("Error loading history expenses", e);
    } finally {
      setHistoryLoading(false);
    }
  };

  const onSelectMonth = (m) => {
    setHistoryMonth(m);
    loadHistory(m, historyYear);
  };

  const changeYear = (delta) => {
    const newYear = historyYear + delta;
    setHistoryYear(newYear);
    loadHistory(historyMonth, newYear);
  };

  const labelFor = (m, y) => {
    const mm = MONTHS.find((x) => x.value === m)?.label || m;
    return `${mm} ${y}`;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Current month section */}
        <Text style={styles.title}>
          All Expenses • {labelFor(month, year)}
        </Text>

        {expenses.length === 0 ? (
          <Text style={styles.emptyText}>
            No expenses recorded yet for this month.
          </Text>
        ) : (
          <FlatList
            data={expenses}
            renderItem={renderExpenseRow}
            keyExtractor={(x) => x.id}
            contentContainerStyle={{ paddingBottom: 24 }}
          />
        )}

        {/* History trigger */}
        <View style={{ marginTop: 16 }}>
          <Text style={styles.historyTitle}>View previous months</Text>
          <Text style={styles.historyHint}>
            Choose any month and year to see older transactions.
          </Text>

          <Pressable
            onPress={openHistoryModal}
            style={({ pressed }) => [
              styles.historyOpenButton,
              pressed && { opacity: 0.8 },
            ]}
          >
            <Text style={styles.historyOpenButtonText}>Open history</Text>
          </Pressable>
        </View>

        {/* History modal */}
        <Modal
          visible={historyVisible}
          animationType="slide"
          transparent={true}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalCard}>
              {/* Header */}
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.modalTitle}>History</Text>
                  <Text style={styles.modalSubtitle}>
                    {labelFor(historyMonth, historyYear)}
                  </Text>
                </View>
                <Pressable onPress={() => setHistoryVisible(false)}>
                  <Text style={styles.modalClose}>✕</Text>
                </Pressable>
              </View>

              {/* Month chips */}
              <View style={styles.monthRow}>
                {MONTHS.map((m) => {
                  const active = m.value === historyMonth;
                  return (
                    <Pressable
                      key={m.value}
                      onPress={() => onSelectMonth(m.value)}
                      style={[
                        styles.monthChip,
                        active && styles.monthChipActive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.monthChipText,
                          active && styles.monthChipTextActive,
                        ]}
                      >
                        {m.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Year stepper */}
              <View style={styles.yearRow}>
                <Pressable
                  onPress={() => changeYear(-1)}
                  style={styles.yearButton}
                >
                  <Text style={styles.yearButtonText}>◀</Text>
                </Pressable>
                <Text style={styles.yearLabel}>{historyYear}</Text>
                <Pressable
                  onPress={() => changeYear(1)}
                  style={styles.yearButton}
                >
                  <Text style={styles.yearButtonText}>▶</Text>
                </Pressable>
              </View>

              {/* History list */}
              {historyLoading ? (
                <View style={{ marginTop: 16 }}>
                  <ActivityIndicator />
                </View>
              ) : historyList.length === 0 ? (
                <Text style={styles.emptyText}>
                  No expenses for this month.
                </Text>
              ) : (
                <FlatList
                  data={historyList}
                  renderItem={renderExpenseRow}
                  keyExtractor={(x) => x.id}
                  contentContainerStyle={{ paddingBottom: 16, marginTop: 8 }}
                />
              )}

              {/* Close button */}
              <Pressable
                onPress={() => setHistoryVisible(false)}
                style={({ pressed }) => [
                  styles.closeButton,
                  pressed && { opacity: 0.8 },
                ]}
              >
                <Text style={styles.closeButtonText}>Close</Text>
              </Pressable>
            </View>
          </View>
        </Modal>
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
      fontSize: 24,
      fontWeight: "700",
      color: theme.text,
      marginBottom: 12,
    },
    row: {
      padding: 12,
      backgroundColor: theme.card,
      borderRadius: 10,
      marginBottom: 10,
      flexDirection: "row",
      alignItems: "center",
      borderWidth: 1,
      borderColor: theme.border,
    },
    note: { color: theme.text, fontWeight: "600" },
    meta: { color: theme.muted, fontSize: 12, marginTop: 2 },
    rightSide: {
      alignItems: "flex-end",
      marginLeft: 12,
    },
    amount: { color: theme.text, fontWeight: "700", marginBottom: 6 },
    deleteBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: "#ef4444",
    },
    deleteText: { color: "#ef4444", fontSize: 12, fontWeight: "600" },
    emptyText: {
      color: theme.muted,
      marginTop: 8,
      fontSize: 14,
    },
    historyTitle: {
      color: theme.text,
      fontSize: 16,
      fontWeight: "600",
      marginBottom: 4,
    },
    historyHint: { color: theme.muted, fontSize: 12, marginBottom: 8 },
    historyOpenButton: {
      marginTop: 4,
      paddingVertical: 10,
      borderRadius: 999,
      backgroundColor: theme.accent,
      alignItems: "center",
    },
    historyOpenButtonText: {
      color: "#fff",
      fontWeight: "600",
      fontSize: 14,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.4)",
      justifyContent: "flex-end",
    },
    modalCard: {
      maxHeight: "80%",
      backgroundColor: theme.background,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      padding: 16,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 8,
    },
    modalTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.text,
    },
    modalSubtitle: {
      fontSize: 13,
      color: theme.muted,
      marginTop: 2,
    },
    modalClose: {
      fontSize: 20,
      color: theme.muted,
    },
    monthRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 6,
      marginTop: 8,
    },
    monthChip: {
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 4,
    },
    monthChipActive: {
      backgroundColor: theme.accent,
      borderColor: theme.accent,
    },
    monthChipText: {
      fontSize: 12,
      color: theme.text,
    },
    monthChipTextActive: {
      color: "#fff",
      fontWeight: "700",
    },
    yearRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      marginTop: 10,
      marginBottom: 8,
      gap: 12,
    },
    yearButton: {
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.border,
    },
    yearButtonText: {
      color: theme.text,
      fontSize: 14,
    },
    yearLabel: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.text,
    },
    closeButton: {
      marginTop: 8,
      paddingVertical: 10,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.border,
      alignItems: "center",
    },
    closeButtonText: {
      color: theme.text,
      fontWeight: "600",
    },
  });
