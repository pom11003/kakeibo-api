import { describe, it, expect, vi, beforeEach } from "vitest";
import request from "supertest";
import { app } from "../app";

// prisma をモック

// 本物の Prisma を差し替える宣言
vi.mock("../prisma", () => ({
  prisma: {
    record: {
      // prisma.record.create という関数は本物のDB処理じゃなくて中身のない偽関数にする
      create: vi.fn(),
    },
  },
}));

import { prisma } from "../prisma";

//--------------------------------//
//  POST /api/records に関するテスト //
//--------------------------------//

//---------- 正常系 -----------///
describe("POST /api/records", () => {
  // 前のテストの記憶を全部消してから始める＝beforeEach
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("正常にレコードを作成できます", async () => {
    // mockResolvedValue（成功したことにする）そしてこのデータを返す
    (prisma.record.create as any).mockResolvedValue({
      id: 1,
      type: "expense",
      category: "食費",
      amount: 1000,
      date: new Date("2026-01-01"),
      memo: "lunch",
    });

    // ブラウザの代わりにExpress に直接 HTTP POST を投げる
    const res = await request(app).post("/api/records").send({
      type: "expense",
      category: "食費",
      amount: 1000,
      date: "2026-01-01",
      memo: "lunch",
    });

    // ステータスが 201 Created か？
    // 返ってきた record の中身が正しいか？ 確認する。
    expect(res.status).toBe(201);
    expect(res.body.record.amount).toBe(1000);
  });

  //------ 異常系1 … 必須項目の不足 ------//
  it("必須項目が不足している場合は 400 を返します", async () => {
    // Prisma は呼ばれてほしくないので、戻り値は設定しない

    const res = await request(app).post("/api/records").send({
      category: "食費",
      amount: 1000,
      date: "2026-01-01",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("必須項目が不足しています");
    expect(prisma.record.create).not.toHaveBeenCalled();
  });

  //----- 異常系2 … create が失敗（例外） → 500 catch に入るとき ------//
  it("prismaが失敗した場合は 500 を返します", async () => {
    // 「DBにつながらなかった」ことにする
    (prisma.record.create as any).mockRejectedValue(
      new Error("DB connection failed"),
    );

    // サーバーにPOST /api/records でこの内容のデータを送って返事をresという箱に入れる。
    const res = await request(app).post("/api/records").send({
      type: "expense",
      category: "食費",
      amount: 1000,
      date: "2026-01-01",
      memo: "lunch",
    });

    // ステータスコードが 500 であること
    expect(res.status).toBe(500);

    // エラーメッセージが正しいこと
    expect(res.body.error).toBe("Failed to create record");

    // Prisma が1回呼ばれていること（途中で失敗）
    expect(prisma.record.create).toHaveBeenCalledTimes(1);
  });
});
