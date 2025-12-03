import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  Alert,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../store/useAuth";
import { api } from "../api/client";

export default function ProfileScreen() {
  const { theme } = useTheme();
  const { user } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const styles = createStyles(theme);

  const initial =
    user?.name?.trim()[0]?.toUpperCase() ||
    user?.email?.trim()[0]?.toUpperCase() ||
    "?";

  const createdAtLabel = user?.createdAt
    ? new Date(user.createdAt).toLocaleString()
    : "Not available";

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Error", "Please fill all password fields.");
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert("Error", "New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New password and confirm password do not match.");
      return;
    }

    try {
      setLoading(true);
      // adjust this endpoint to match your backend
      await api.post("/auth/change-password", {
        currentPassword,
        newPassword,
      });
      Alert.alert("Success", "Password updated successfully.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e) {
      console.log("Change password error", e?.response?.data || e);
      Alert.alert(
        "Error",
        e?.response?.data?.message || "Could not change password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Profile</Text>

        {/* Avatar + basic info */}
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.nameText}>
              {user?.name || "Anonymous User"}
            </Text>
            <Text style={styles.emailText}>{user?.email}</Text>
            <Text style={styles.metaText}>
              User ID: {user?.id || "Not available"}
            </Text>
            <Text style={styles.metaText}>Joined: {createdAtLabel}</Text>
          </View>
        </View>

        {/* Info section */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Account info</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Name</Text>
            <Text style={styles.infoValue}>
              {user?.name || "Not provided"}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Email</Text>
            <Text style={styles.infoValue}>{user?.email || "Not provided"}</Text>
          </View>
        </View>

        {/* Change password */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Change password</Text>

          <Text style={styles.fieldLabel}>Current password</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            placeholder="Current password"
            placeholderTextColor={theme.muted}
            value={currentPassword}
            onChangeText={setCurrentPassword}
          />

          <Text style={styles.fieldLabel}>New password</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            placeholder="New password"
            placeholderTextColor={theme.muted}
            value={newPassword}
            onChangeText={setNewPassword}
          />

          <Text style={styles.fieldLabel}>Confirm new password</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            placeholder="Confirm new password"
            placeholderTextColor={theme.muted}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />

          <Pressable
            onPress={handleChangePassword}
            disabled={loading}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              loading && { opacity: 0.6 },
            ]}
          >
            <Text style={styles.buttonText}>
              {loading ? "Updating..." : "Update password"}
            </Text>
          </Pressable>

          <Text style={styles.smallNote}>
            Make sure to remember your new password. This will be required for
            your next login.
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
      fontSize: 24,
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
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 14,
      backgroundColor: theme.mode === "dark" ? "#1f2937" : "#dbeafe",
    },
    avatarText: {
      fontSize: 26,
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
      marginTop: 2,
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
    infoRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      marginBottom: 6,
    },
    infoLabel: {
      fontSize: 13,
      color: theme.muted,
    },
    infoValue: {
      fontSize: 13,
      color: theme.text,
      maxWidth: "60%",
      textAlign: "right",
    },
    fieldLabel: {
      fontSize: 13,
      color: theme.muted,
      marginTop: 8,
      marginBottom: 4,
    },
    input: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 8,
      color: theme.text,
      backgroundColor: theme.background,
      fontSize: 14,
    },
    button: {
      marginTop: 12,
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
