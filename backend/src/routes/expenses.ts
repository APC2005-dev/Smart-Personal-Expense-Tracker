import { Router } from "express";
import { prisma } from "../db.js";
import { AuthedRequest } from "../middleware/auth.js";

const r = Router();

/**
 * GET /api/expenses
 * List expenses for the authenticated user for a given month/year.
 * Query params: ?month=MM&year=YYYY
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

    const expenses = await prisma.expense.findMany({
      where: { userId, month, year },
      orderBy: { day: "desc" }, // most recent first
    });

    return res.json(expenses);
  } catch (err) {
    console.error("GET /expenses error:", err);
    return res.status(500).json({ error: "Failed to load expenses" });
  }
});

/**
 * GET /api/expenses/all
 * Same as above but ordered ascending by day — for "All Expenses" screen.
 */
r.get("/all", async (req: AuthedRequest, res) => {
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

    const expenses = await prisma.expense.findMany({
      where: { userId, month, year },
      orderBy: { day: "asc" },
    });

    return res.json(expenses);
  } catch (err) {
    console.error("GET /expenses/all error:", err);
    return res.status(500).json({ error: "Failed to load all expenses" });
  }
});

/**
 * POST /api/expenses
 * Create a new expense for the authenticated user.
 * Body: { amount, note?, categoryId?, day, month, year }
 */
r.post("/", async (req: AuthedRequest, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { amount, note, categoryId, day, month, year } = req.body;

    if (
      amount == null ||
      day == null ||
      month == null ||
      year == null ||
      Number.isNaN(Number(amount))
    ) {
      return res.status(400).json({
        error: "amount, day, month and year are required and must be valid",
      });
    }

    const expense = await prisma.expense.create({
      data: {
        userId,
      amount: Number(amount),
        day: Number(day),
        month: Number(month),
        year: Number(year),
        note: note ?? null,
        categoryId: categoryId ?? null,
      },
    });

    return res.json(expense);
  } catch (err) {
    console.error("POST /expenses error:", err);
    return res.status(500).json({ error: "Failed to create expense" });
  }
});

/**
 * DELETE /api/expenses/:id
 * Delete a single expense that belongs to the authenticated user.
 */
r.delete("/:id", async (req: AuthedRequest, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const id = String(req.params.id);

    const result = await prisma.expense.deleteMany({
      where: { id, userId },
    });

    if (result.count === 0) {
      return res.status(404).json({ error: "Expense not found" });
    }

    return res.json({ ok: true });
  } catch (err) {
    console.error("DELETE /expenses/:id error:", err);
    return res.status(500).json({ error: "Failed to delete expense" });
  }
});

export default r;
