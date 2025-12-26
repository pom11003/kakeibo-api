import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    // 既存データを消したい場合
    await prisma.record.deleteMany();

    // 初期データ
    await prisma.record.createMany({
        data: [
            {
                type: "expense",
                category: "カフェ",
                amount: 450,
                date: new Date("2025-12-03"),
                memo: "Prismaで入れたコーヒー",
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
