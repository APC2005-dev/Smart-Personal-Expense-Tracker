import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRouter from "./routes/auth.js";
import expensesRouter from './routes/expenses.js';
import forecastRouter from './routes/forecast.js';
import accountRouter from "./routes/account.js";
import { requireAuth } from "./middleware/auth.js";
import categoriesRouter from './routes/categories.js';
import budgetRouter from "./routes/budget.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", authRouter);
app.use("/api/account", requireAuth, accountRouter);
app.use("/api/budget", requireAuth, budgetRouter);

app.get('/health', (_req, res) => res.json({ ok: true }));
app.use("/api/expenses", requireAuth, expensesRouter);
app.use("/api/forecast", requireAuth, forecastRouter);
app.use('/api/categories', categoriesRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`API running on :${port}`));