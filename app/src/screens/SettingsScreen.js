import React from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../store/useAuth";
import { useTheme } from "../context/ThemeContext";
import { useExpenses } from "../store/useExpenses";
import { useNavigation } from "@react-navigation/native";

export default function SettingsScreen() {
  const { theme, toggleTheme } = useTheme();
  const { user, logout, deleteAccount, loading } = useAuth();
  const { forecast, expenses, month, year } = useExpenses();
  const navigation = useNavigation();

  const styles = createStyles(theme);

  const confirmLogout = () => {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: () => logout(),
      },
    ]);
  };

  const confirmDelete = () => {
    Alert.alert(
      "Delete account",
      "This will permanently delete your account and all expenses, budgets and categories. This cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            await deleteAccount();
          },
        },
      ]
    );
  };

  const initial =
    user?.name?.trim()[0]?.toUpperCase() ||
    user?.email?.trim()[0]?.toUpperCase() ||
    "?";

  const spentSoFar = Math.round(forecast?.spentSoFar || 0);
  const predictedTotal = Math.round(forecast?.predictedTotal || 0);
  const budgetAmount =
    forecast?.budgetAmount != null ? Math.round(forecast.budgetAmount) : null;
  const totalTx = expenses?.length ?? 0;

  const monthLabel = new Date(year, month - 1, 1).toLocaleString("default", {
    month: "long",
    year: "numeric",
  });

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Settings</Text>

        {/* 👤 Profile header */}
        <Pressable
          style={styles.profileCard}
          onPress={() => navigation.navigate("Profile")}
        >
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.nameText}>
              {user?.name || "Anonymous User"}
            </Text>
            <Text style={styles.emailText}>{user?.email}</Text>
            <Text style={styles.metaText}>
              Tap to view account details
            </Text>
          </View>
        </Pressable>


        {/* 📊 Quick finance snapshot */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>This month at a glance</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Spent so far</Text>
              <Text style={styles.statValue}>₹{spentSoFar}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Predicted total</Text>
              <Text style={styles.statValue}>₹{predictedTotal}</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>Transactions</Text>
              <Text style={styles.statValue}>{totalTx}</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={[styles.statItem, { alignItems: "flex-start" }]}>
              <Text style={styles.statLabel}>Budget</Text>
              <Text style={styles.statValue}>
                {budgetAmount != null ? `₹${budgetAmount}` : "Not set"}
              </Text>
            </View>
          </View>
        </View>

        {/* 🎨 Appearance */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Appearance</Text>
          <Pressable
            onPress={toggleTheme}
            style={({ pressed }) => [
              styles.buttonSecondary,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonSecondaryText}>
              Switch to {theme.mode === "dark" ? "Light" : "Dark"} mode
            </Text>
          </Pressable>
        </View>

        {/* ⚙️ Account */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account</Text>

          <Pressable
            onPress={confirmLogout}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonText}>
              {loading ? "Please wait..." : "Log out"}
            </Text>
          </Pressable>

          <Pressable
            onPress={confirmDelete}
            style={({ pressed }) => [
              styles.buttonDanger,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonDangerText}>
              {loading ? "Deleting..." : "Delete account"}
            </Text>
          </Pressable>

          <Text style={styles.smallNote}>
            Deleting your account will remove all expenses, budgets and
            categories linked to you. This is permanent.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: theme.background,
    },
    scrollContent: {
      padding: 16,
      paddingBottom: 24,
    },
    screenTitle: {
      fontSize: 25,
      fontWeight: "800",
      color: theme.text,
      marginBottom: 16,
    },
    profileCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: theme.card,
      borderRadius: 18,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.border,
      marginBottom: 16,
    },
    avatar: {
      width: 54,
      height: 54,
      borderRadius: 27,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 12,
      backgroundColor: theme.mode === "dark" ? "#1f2937" : "#dbeafe",
    },
    avatarText: {
      fontSize: 22,
      fontWeight: "800",
      color: theme.mode === "dark" ? "#e5e7eb" : "#1f2937",
    },
    nameText: {
      fontSize: 18,
      fontWeight: "700",
      color: theme.text,
    },
    emailText: {
      fontSize: 14,
      color: theme.muted,
      marginTop: 2,
    },
    metaText: {
      fontSize: 12,
      color: theme.muted,
      marginTop: 4,
    },
    card: {
      backgroundColor: theme.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    cardTitle: {
      fontSize: 15,
      fontWeight: "700",
      color: theme.text,
      marginBottom: 10,
    },
    statsRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 6,
      gap: 8,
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
    button: {
      marginTop: 8,
      backgroundColor: theme.accent,
      paddingVertical: 12,
      borderRadius: 999,
      alignItems: "center",
    },
    buttonText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 15,
    },
    buttonDanger: {
      marginTop: 8,
      backgroundColor: "#ef4444",
      paddingVertical: 12,
      borderRadius: 999,
      alignItems: "center",
    },
    buttonDangerText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 15,
    },
    buttonSecondary: {
      marginTop: 4,
      paddingVertical: 10,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.accent,
      alignItems: "center",
    },
    buttonSecondaryText: {
      color: theme.accent,
      fontWeight: "600",
      fontSize: 14,
    },
    buttonPressed: {
      opacity: 0.9,
      transform: [{ scale: 0.98 }],
    },
    smallNote: {
      marginTop: 8,
      fontSize: 11,
      color: theme.muted,
    },
  });
