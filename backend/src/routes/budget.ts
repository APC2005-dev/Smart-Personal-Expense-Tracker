import { Router } from "express";
import { prisma } from "../db.js";
import { AuthedRequest } from "../middleware/auth.js";

const r = Router();

/**
 * POST /api/budget
 * Set or update budget for a month
 */
r.post("/", async (req: AuthedRequest, res) => {
  try {
    const userId = req.userId;
    const { amount, month, year } = req.body;

    if (!amount || !month || !year)
      return res.status(400).json({ error: "amount, month, year required" });

    const budget = await prisma.budget.upsert({
      where: {
        userId_month_year: { userId, month, year },
      },
      update: { amount },
      create: { userId, amount, month, year },
    });

    return res.json({ success: true, budget });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to set budget" });
  }
});

/**
 * GET /api/budget?month=&year=
 * Get user's budget for selected month
 */
r.get("/", async (req: AuthedRequest, res) => {
  const userId = req.userId;
  const month = Number(req.query.month);
  const year = Number(req.query.year);

  const budget = await prisma.budget.findFirst({
    where: { userId, month, year },
  });

  res.json(budget || null);
});

export default r;
