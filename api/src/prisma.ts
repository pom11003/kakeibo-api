// PrismaClient は 設計図 のようなもの
// new PrismaClient() で作った prisma が インスタンス
// → 実際に DB にアクセスできる「実体」

import { PrismaClient } from "@prisma/client";

export const prisma = new PrismaClient();
