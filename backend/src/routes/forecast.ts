import { Router } from "express";
import { prisma } from "../db.js";
import { AuthedRequest } from "../middleware/auth.js";
import { predictMonthlyTotal } from "../ml/monthlyModel.js";

const r = Router();

/**
 * GET /api/forecast
 * Returns:
 *  - daily expenses (day, amount)
 *  - spentSoFar
 *  - predictedTotal
 *  - budget info + status
 *  - remainingAmount, suggestedDailyLimit
 */
r.get("/", async (req: AuthedRequest, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const month = Number(req.query.month);
    const year = Number(req.query.year);

    if (!month || !year || Number.isNaN(month) || Number.isNaN(year)) {
      return res
        .status(400)
        .json({ error: "month and year are required as numbers" });
    }

    const daysInMonth = new Date(year, month, 0).getDate();

    // 1) Group expenses by day for this user+month
    const grouped = await prisma.expense.groupBy({
      by: ["day"],
      _sum: { amount: true },
      where: { userId, month, year },
      orderBy: { day: "asc" },
    });

    const daily = grouped.map((e) => ({
      day: e.day,
      amount: Number(e._sum.amount || 0),
    }));

    const spentSoFar = daily.reduce((sum, d) => sum + d.amount, 0);

     // 2) Get user's budget, if any
    const budget = await prisma.budget.findFirst({
      where: { userId, month, year },
    });
    const budgetAmount = budget ? Number(budget.amount) : null;

    if (!daily.length) {
      // No expenses yet -> nothing to predict
      let budgetStatus:
        | "NO_BUDGET"
        | "ON_TRACK"
        | "AT_RISK"
        | "OVER_BUDGET" = "NO_BUDGET";
      let budgetDelta: number | null = null;
      let budgetMessage = "No budget set for this month.";

      if (budgetAmount != null) {
        // User HAS set a budget, but spent nothing yet
        budgetStatus = "ON_TRACK";
        budgetDelta = budgetAmount; // full budget remaining
        budgetMessage =
          "You haven't spent anything yet. You're fully within your budget.";
      }
      return res.json({
        ready: false,
        reason: "no_data",
        message: "No expenses recorded yet for this month.",
        month,
        year,
        daysInMonth,
        daily,
        spentSoFar:0,

        budgetAmount,
        budgetStatus,
        budgetDelta,
        budgetMessage,
        
        remainingDays: daysInMonth,
        remainingAmount: budgetAmount ??0,
        suggestedDailyLimit:
        budgetAmount!=null?budgetAmount/daysInMonth:0,
      });
    }

    const cutDay = daily[daily.length - 1].day;
    const safeDay = Math.max(cutDay, 1);

   

    // ---------- PREDICTION LOGIC ----------
    const avgPerDay = spentSoFar / safeDay;
    const naivePrediction = avgPerDay * daysInMonth;

    const MIN_MODEL_DAYS = 7;  // after this, we trust the ML model more
    const VERY_EARLY_DAYS = 3;

    let predictedTotal: number;

    if (cutDay < VERY_EARLY_DAYS) {
      // 🌱 Days 1–2: be very conservative, don't scream "OVER BUDGET"
      if (budgetAmount != null) {
        // Blend naive with budget so it doesn't explode
        const blended = (naivePrediction + budgetAmount) / 2;
        predictedTotal = Math.min(blended, budgetAmount * 1.1);
      } else {
        predictedTotal = naivePrediction;
      }
    } else if (cutDay < MIN_MODEL_DAYS) {
      // 🌿 Days 3–6: use smoothed average (with budget if available)
      if (budgetAmount != null) {
        const blended = (naivePrediction + budgetAmount) / 2;
        predictedTotal = blended;
      } else {
        predictedTotal = naivePrediction;
      }
    } else {
      // 🌳 Day 7+ : blend ML model with naive
      const mlPred = predictMonthlyTotal(cutDay, spentSoFar, daysInMonth);
      const blended = 0.5 * naivePrediction + 0.5 * mlPred;
      predictedTotal = blended;
    }

    // Never predict less than already spent
    predictedTotal = Math.max(predictedTotal, spentSoFar);

    // ---------- REMAINING + DAILY LIMIT ----------
    const remainingDays = Math.max(daysInMonth - cutDay, 0);
    const remainingAmount = Math.max(predictedTotal - spentSoFar, 0);
    const suggestedDailyLimit =
      remainingDays > 0 ? remainingAmount / remainingDays : 0;

    // ---------- BUDGET STATUS ----------
    let budgetStatus: "NO_BUDGET" | "ON_TRACK" | "AT_RISK" | "OVER_BUDGET" =
      "NO_BUDGET";
    let budgetDelta: number | null = null;
    let budgetMessage = "No budget set for this month.";

    if (budgetAmount != null) {
      budgetDelta = budgetAmount - predictedTotal;
      const usagePercent =
        budgetAmount > 0 ? (predictedTotal / budgetAmount) * 100 : 0;

      const isVeryEarly = cutDay <= VERY_EARLY_DAYS;
      const spendingLow = spentSoFar <= budgetAmount * 0.1; // 10% of budget

      if (isVeryEarly && spendingLow) {
        // 🟢 Treat as on track AND don't say "over budget" yet
        budgetStatus = "ON_TRACK";
        budgetMessage =
          "It's too early to judge. So far you're within your budget.";

        // Override delta so UI shows remaining budget, not "over budget"
        budgetDelta = budgetAmount - spentSoFar; // how much of budget is left so far
      } else if (usagePercent <= 90) {
        budgetStatus = "ON_TRACK";
        budgetMessage =
          "You are on track to stay within your budget for this month.";
      } else if (usagePercent <= 110) {
        budgetStatus = "AT_RISK";
        budgetMessage =
          "You are close to your budget limit. Consider reducing daily spending.";
      } else {
        budgetStatus = "OVER_BUDGET";
        budgetMessage =
          "You are likely to exceed your budget. You need to cut down expenses.";
      }
    }


    return res.json({
      ready: true,
      month,
      year,
      daysInMonth,
      cutDay,
      daily,
      spentSoFar,
      predictedTotal,

      budgetAmount,
      budgetStatus,
      budgetDelta,
      budgetMessage,

      remainingDays,
      remainingAmount,
      suggestedDailyLimit,
    });
  } catch (err) {
    console.error("GET /forecast error:", err);
    return res.status(500).json({ error: "Failed to calculate forecast" });
  }
});

export default r;
