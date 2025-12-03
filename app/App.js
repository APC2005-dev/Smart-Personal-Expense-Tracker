import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Dashboard from "./src/screens/Dashboard";
import AddExpense from "./src/screens/AddExpense";
import Analytics from "./src/screens/Analytics";
import AuthScreen from "./src/screens/AuthScreen";
import AllExpensesScreen from "./src/screens/AllExpensesScreen";
import SetBudgetScreen from "./src/screens/SetBudgetScreen";
import { ThemeProvider, useTheme } from "./src/context/ThemeContext";
import { useAuth } from "./src/store/useAuth";
import SettingsScreen from "./src/screens/SettingsScreen";
import { Ionicons } from "@expo/vector-icons";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import ProfileScreen from "./src/screens/ProfileScreen";


const Tab = createBottomTabNavigator();
const SettingsStack = createNativeStackNavigator();

function SettingsStackScreen() {
  const { theme } = useTheme();

  return (
    <SettingsStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.card },
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <SettingsStack.Screen
        name="SettingsHome"
        component={SettingsScreen}
        options={{ title: "Settings", headerShown: false }}
      />
      <SettingsStack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: "Profile" }}
      />
    </SettingsStack.Navigator>
  );
}


function AuthedTabs() {
  const { theme } = useTheme();

  return (
    <NavigationContainer
      theme={{
        dark: theme.mode === "dark",
        colors: {
          background: theme.background,
          card: theme.card,
          text: theme.text,
          border: theme.border,
          primary: theme.accent,
          notification: theme.accent,
        },
      }}
    >
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: theme.accent,
          tabBarInactiveTintColor: theme.muted,
          tabBarShowLabel: true,
          tabBarLabelStyle: {
            fontSize: 9,
          },
          tabBarStyle: {
            backgroundColor: theme.card,
            borderTopColor: theme.border,
            height: 60,
            paddingBottom: 6,
            paddingTop: 4,
          },
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            switch (route.name) {
              case "Dashboard":
                iconName = focused ? "home" : "home-outline";
                break;
              case "Set Budget":
                iconName = focused ? "wallet" : "wallet-outline";
                break;
              case "Add":
                iconName = focused ? "add-circle" : "add-circle-outline";
                break;
              case "Analytics":
                iconName = focused ? "stats-chart" : "stats-chart-outline";
                break;
              case "All Expenses":
                iconName = focused ? "list" : "list-outline";
                break;
              case "Settings":
                iconName = focused ? "settings" : "settings-outline";
                break;
              default:
                iconName = "ellipse-outline";
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Dashboard" component={Dashboard} />
        <Tab.Screen name="Set Budget" component={SetBudgetScreen} />
        <Tab.Screen name="Add" component={AddExpense} />
        <Tab.Screen name="Analytics" component={Analytics} />
        <Tab.Screen name="All Expenses" component={AllExpensesScreen} />
        <Tab.Screen name="Settings" component={SettingsStackScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

function Root() {
  const { user } = useAuth();

  if (!user) {
    return <AuthScreen />;
  }

  return <AuthedTabs />;
}

export default function App() {
  return (
    <ThemeProvider>
      <Root />
    </ThemeProvider>
  );
}
