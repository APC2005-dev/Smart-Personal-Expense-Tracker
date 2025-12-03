import { Router } from "express";
import { prisma } from "../db.js";
import { AuthedRequest } from "../middleware/auth.js";

const r = Router();

/**
 * DELETE /api/account
 * Deletes the current user's data and account.
 */
r.delete("/", async (req: AuthedRequest, res) => {
  try {
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Delete in child → parent order to satisfy foreign key constraints
    await prisma.expense.deleteMany({ where: { userId } });
    await prisma.budget.deleteMany({ where: { userId } });
    await prisma.category.deleteMany({ where: { userId } });

    await prisma.user.delete({ where: { id: userId } });

    return res.json({ success: true, message: "Account deleted" });
  } catch (err) {
    console.error("Delete account error:", err);
    return res
      .status(500)
      .json({ error: "Failed to delete account. Please try again." });
  }
});

export default r;
