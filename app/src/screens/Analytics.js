import React, { useMemo } from "react";
import {
  View,
  Text,
  Dimensions,
  ScrollView,
  StyleSheet,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { SafeAreaView } from "react-native-safe-area-context";
import { useExpenses } from "../store/useExpenses";
import { useTheme } from "../context/ThemeContext";

export default function Analytics() {
  const { forecast } = useExpenses();
  const { theme } = useTheme();

  const styles = createStyles(theme);

  const daily = forecast?.daily || [];

  const spentSoFar = Math.round(forecast?.spentSoFar || 0);
  const predictedTotal = Math.round(forecast?.predictedTotal || 0);
  const remainingDays = forecast?.remainingDays || 0;
  const suggestedDailyLimit = Math.round(
    forecast?.suggestedDailyLimit || 0
  );

  // 📈 Spending trend calculation
  const trend = useMemo(() => {
    if (!daily || daily.length < 2) return "Not enough data";

    const first3 = daily.slice(0, Math.min(3, daily.length));
    const last3 = daily.slice(-3);

    const avgStart =
      first3.reduce((s, x) => s + x.amount, 0) / first3.length;
    const avgEnd =
      last3.reduce((s, x) => s + x.amount, 0) / last3.length;

    if (avgEnd > avgStart * 1.3) return "↑ Increasing sharply";
    if (avgEnd > avgStart * 1.1) return "↗ Mildly increasing";
    if (avgEnd < avgStart * 0.7) return "↓ Dropping fast";
    if (avgEnd < avgStart * 0.9) return "↘ Mildly decreasing";
    return "→ Stable";
  }, [daily]);

  const chartConfig = {
    backgroundColor: theme.background,
    backgroundGradientFrom: theme.background,
    backgroundGradientTo: theme.card,
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(59,130,246,${opacity})`, // accent-ish
    labelColor: (opacity = 1) =>
      `rgba(${theme.mode === "dark" ? "249,250,251" : "15,23,42"},${opacity})`,
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <Text style={styles.title}>Analytics</Text>

        {/* 📊 Daily spending chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Daily Spending Trend</Text>

          {daily.length > 0 ? (
            <LineChart
              data={{
                labels: daily.map((d) => d.day.toString()),
                datasets: [
                  {
                    data: daily.map((d) => d.amount),
                    strokeWidth: 2,
                  },
                ],
              }}
              width={Dimensions.get("window").width - 32}
              height={220}
              yAxisSuffix="₹"
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          ) : (
            <Text style={styles.noData}>
              No data yet. Add some expenses to see your trend.
            </Text>
          )}
        </View>

        {/* Summary cards */}
        <View style={styles.row}>
          <View style={styles.cardSmall}>
            <Text style={styles.cardLabel}>Spent so far</Text>
            <Text style={styles.cardValue}>₹{spentSoFar}</Text>
          </View>

          <View style={styles.cardSmall}>
            <Text style={styles.cardLabel}>Predicted total</Text>
            <Text style={styles.cardValue}>₹{predictedTotal}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.cardSmall}>
            <Text style={styles.cardLabel}>Remaining days</Text>
            <Text style={styles.cardValue}>{remainingDays}</Text>
          </View>

          <View style={styles.cardSmall}>
            <Text style={styles.cardLabel}>Suggested daily limit</Text>
            <Text style={styles.cardValue}>
              {suggestedDailyLimit > 0 ? `₹${suggestedDailyLimit}` : "—"}
            </Text>
          </View>
        </View>

        {/* Trend insight */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Spending trend</Text>
          <Text style={styles.trendText}>{trend}</Text>
          <Text style={styles.muted}>
            Trend is calculated by comparing your last few days of
            spending with the start of the month.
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
    scroll: {
      flex: 1,
    },
    content: {
      padding: 16,
      paddingBottom: 32,
    },
    title: {
      fontSize: 24,
      fontWeight: "800",
      color: theme.text,
      marginBottom: 12,
    },
    card: {
      backgroundColor: theme.card,
      padding: 16,
      borderRadius: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: theme.border,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: "700",
      color: theme.text,
      marginBottom: 12,
    },
    chart: {
      borderRadius: 16,
    },
    noData: {
      color: theme.muted,
      textAlign: "center",
      marginTop: 20,
    },
    row: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 12,
    },
    cardSmall: {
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
    trendText: {
      fontSize: 16,
      fontWeight: "600",
      color: theme.text,
      marginBottom: 4,
    },
    muted: {
      fontSize: 13,
      color: theme.muted,
      marginTop: 2,
    },
  });
