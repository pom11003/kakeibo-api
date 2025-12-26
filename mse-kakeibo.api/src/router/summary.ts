import express from "express";
import { prisma } from "../prisma";


const router = express.Router();

router.get("/", async (req, res) => {
    try {
        const year = Number(req.query.year);
        const month = Number(req.query.month);

        if (!year || !month) {
            return res.status(400).json({ error: "year と month が必要です" });
        }

        // 対象月の開始日と翌月の開始日
        const startDate = new Date(Date.UTC(year, month - 1, 1)); // 月初 0時 UTC
        const endDate = new Date(Date.UTC(year, month, 1));       // 翌月初 0時 UTC

        const records = await prisma.record.findMany({
            where: {
                date: {
                    gte: startDate,
                    lt: endDate,
                },
            },
        });

        const income = records
            .filter(r => r.type === "income")
            .reduce((sum, r) => sum + r.amount, 0);

        const expense = records
            .filter(r => r.type === "expense")
            .reduce((sum, r) => sum + r.amount, 0);

        const balance = income - expense;

        res.json({ year, month, income, expense, balance });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "サーバーエラー" });
    }
});

export default router;
