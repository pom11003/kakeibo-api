import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();

async function main() {
    await prisma.record.createMany({
        data: [
            { type: "income", category: "給料", amount: 300000 },
            { type: "expense", category: "食費", amount: 5000 },
        ],
    });
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
