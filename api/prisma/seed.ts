import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    // 既存データを消したい場合（任意）
    await prisma.record.deleteMany();

    // 初期データ投入
    await prisma.record.createMany({
        data: [
            {
                type: "expense",
                category: "食費",
                amount: 1200,
                date: new Date("2025-12-01"),
                memo: "ランチ",
            },
            {
                type: "income",
                category: "給料",
                amount: 300000,
                date: new Date("2025-12-01"),
                memo: "12月分",
            },
            {
                type: "expense",
                category: "交通費",
                amount: 800,
                date: new Date("2025-12-02"),
                memo: "電車",
            },
        ],
    });
}

main()
    .then(() => {
        console.log("🌱 Seed data inserted");
    })
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
