# Smart Expense Tracker 🧠💸

Smart Expense Tracker is a **mobile-first personal finance app** built with **React Native (Expo)** and a **Node.js + Express + Prisma + MySQL** backend.

The app helps users:

- Track daily expenses
- Set a monthly budget
- See **AI-ish** (actually linear regression) forecast of total spending
- Get insights like **“On track”, “At risk”, “Over budget”**
- View all expenses for the current month and past months
- Use a **floating in-app calculator**
- Toggle **light/dark mode**
- Manage their account (profile, logout, delete account)

> The project is split into two folders:
> - `app/` → Expo React Native client
> - `backend/` → Express + Prisma + MySQL API

---

## ✨ Features

### Core

- Add expenses with **amount + note + date**
- View **recent expenses on the Dashboard**
- **All Expenses** screen with full monthly history
- **Set Monthly Budget** per user per month
- Budget-aware insights on the Dashboard:
  - “On Track”
  - “At Risk”
  - “Over Budget”
  - “No Budget / Budget set but no data yet”

### AI / Prediction

- Uses a **pre-trained Linear Regression model** (no TensorFlow, no sklearn in production)
- Model predicts **total monthly spending** from:
  - Day of month (`cutDay`)
  - Cumulative spending so far (`spentSoFar`)
- Forecast API returns:
  - `predictedTotal`
  - `remainingAmount`
  - `suggestedDailyLimit`
  - Budget-status and messages

### UI / UX

- Modern, clean **Dashboard**
- **Analytics** screen with charts (using `react-native-chart-kit`)
- **Floating calculator** in the “Add Expense” screen
- **Light/Dark theme toggle**
- Settings screen with:
  - Profile header
  - Quick monthly stats
  - Theme toggle
  - Logout
  - Delete account

### Auth / Accounts

- User registration and login
- Each user has:
  - Their own expenses
  - Their own budgets and categories
  - Their own forecast data
- Settings → Profile screen:
  - Shows name, email, user id, joined date
  - UI for changing password via `/auth/change-password`

---

## 🧱 Tech Stack

### Mobile App (client)

- **React Native** (via Expo SDK)
- **Expo Go** for running on physical device
- `@react-navigation/native` + bottom tabs + native stack
- Global state with **Zustand** (`useExpenses`, `useAuth`)
- **`react-native-chart-kit`** for graphs
- Custom **light/dark theme** via `ThemeContext`
- `axios` for HTTP calls to backend

### Backend (API)

- **Node.js + Express**
- **Prisma ORM** with MySQL
- **MySQL** running in Docker (via `docker-compose.yml`)
- JWT-based auth middleware (`requireAuth`, `AuthedRequest`)
- RESTful endpoints for:
  - `/auth`
  - `/account`
  - `/expenses`
  - `/budget`
  - `/categories`
  - `/forecast`

### ML / Forecasting

- Model originally trained in **Python/Colab** using a CSV of expenses
- Fitted a **simple linear regression**:
  ```txt
  predictedMonthlyTotal = slope * cutDay + intercept

### After Cloning in your system

-create a .env file in your backend folder
-paste this in it:
DATABASE_URL="mysql://appuser:appuserpassword@localhost:3306/smart_expense_db"
PORT=4000
