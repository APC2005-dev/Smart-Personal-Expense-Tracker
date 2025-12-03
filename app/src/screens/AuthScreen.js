import React, { useState } from "react";
import { View, Text, TextInput, Pressable, StyleSheet } from "react-native";
import { useAuth } from "../store/useAuth";
import { useTheme } from "../context/ThemeContext";

export default function AuthScreen() {
  const { theme } = useTheme();
  const { login, register, loading, error } = useAuth();

  const [mode, setMode] = useState("login"); // 'login' | 'register'
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");

  const styles = createStyles(theme);

  const onSubmit = async () => {
    if (mode === "login") {
      await login(email, password);
    } else {
      await register(email, password, name);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {mode === "login" ? "Sign In" : "Create Account"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor={theme.muted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />

      {mode === "register" && (
        <TextInput
          style={styles.input}
          placeholder="Name (optional)"
          placeholderTextColor={theme.muted}
          value={name}
          onChangeText={setName}
        />
      )}

      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor={theme.muted}
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      {error && <Text style={styles.error}>{error}</Text>}

      <Pressable
        onPress={onSubmit}
        style={({ pressed }) => [
          styles.button,
          pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] },
        ]}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading
            ? "Please wait..."
            : mode === "login"
            ? "Sign In"
            : "Register"}
        </Text>
      </Pressable>

      <Pressable
        onPress={() =>
          setMode((m) => (m === "login" ? "register" : "login"))
        }
        style={styles.switch}
      >
        <Text style={styles.switchText}>
          {mode === "login"
            ? "New here? Create an account"
            : "Already have an account? Sign in"}
        </Text>
      </Pressable>
    </View>
  );
}

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
      padding: 24,
      justifyContent: "center",
    },
    title: {
      fontSize: 26,
      fontWeight: "800",
      color: theme.text,
      marginBottom: 24,
      textAlign: "center",
    },
    input: {
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      color: theme.text,
      backgroundColor: theme.card,
      marginBottom: 12,
    },
    button: {
      backgroundColor: theme.accent,
      borderRadius: 999,
      paddingVertical: 14,
      alignItems: "center",
      marginTop: 4,
    },
    buttonText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 16,
    },
    error: {
      color: theme.danger || "#ef4444",
      marginBottom: 8,
      textAlign: "center",
    },
    switch: {
      marginTop: 16,
      alignItems: "center",
    },
    switchText: {
      color: theme.accent,
      fontSize: 13,
    },
  });
