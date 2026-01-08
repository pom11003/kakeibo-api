// 「records に関する処理専門」
// GET /api/records
// POST /api/records
// PATCH /api/records/:id
// DELETE /api/records/:id

// import { Express } from "express";
import express from "express";
import { prisma } from "../prisma";
import logger from "../context/logger";

// Express のルーターを作成
const router = express.Router();

//-----------------------------------------//
//  GET /api/records(一覧取得 or 日付指定取得) //
//-----------------------------------------//
//----- READ「全件をください」= findmany -----//
// router.get …GETで来たら、この中で仕事をするよ
router.get("/", async (req, res) => {
  try {
    // 日付が指定されているかどうかを調べる
    const dateQuery = req.query.date as string | undefined;

    // where 「どんな条件で探すか」
    let where = {};
    // もし日付が書いてあったら
    if (dateQuery) {
      // 日付指定がある場合
      const start = new Date(dateQuery + "T00:00:00Z");
      const end = new Date(start);
      end.setDate(end.getDate() + 1);

      // 「日付の条件」gte → これ以上（start から）lt → これより前（end より前）
      // →「この日の記録だけ取ってきてね」
      where = {
        date: {
          gte: start,
          lt: end,
        },
      };
    }

    // where → さっき作った条件  orderBy → 日付が新しい順に並べる
    const records = await prisma.record.findMany({
      where,
      orderBy: { date: "desc" },
    });

    res.json({ records });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
  }
});

//-------------------------------------------------------//
//  GET /api/records/:id （IDを指定して、記録を1件だけ取得する） //
//-------------------------------------------------------//
//----- READ 1件「idが123の行をください」 = findUnique -------//
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params; // URLからIDを取得

    // Prisma でDBから1件取得
    // findUnique()は「条件に合う1件だけ取得」 のメソッド
    const record = await prisma.record.findUnique({
      where: { id: Number(id) }, // 「id列がこの値のレコード」を探してね reqは文字列・DBは整数型
    });

    if (!record) {
      // 見つからなければ 404
      return res.status(404).json({
        error: "Record not found",
      });
    }

    // 見つかれば返却
    res.status(200).json({ record });

    // DBやサーバーでエラーが起きた場合 500 を返す
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch record" });
  }
});

//-------------------------//
//  POST /api/records 作成
//-------------------------//
//------- CREATE「新しいレコードのデータ」 = create(新しい行を作り返事を返す) -------//
router.post("/", async (req, res) => {
  // JSON データを分解して、各データを取得
  const { type, category, amount, date, memo } = req.body;

  //   必須項目が揃っているかチェック
  if (!type || !category || amount === undefined || !date) {
    logger.warn("Invalid request: missing required fields", { body: req.body });
    // 400 Bad Request をクライアントに返す
    return res.status(400).json({ error: "Missing required fields" });
  }
  // DB操作の処理は失敗する可能性がある。サーバーのクラッシュを防ぐためにtry
  try {
    // Prisma で 新しいレコードを作成
    const record = await prisma.record.create({
      data: {
        type,
        category,
        amount: Number(amount),
        date: new Date(date),
        memo,
      },
    });

    // 作成成功を サーバーログに記録
    logger.info("Record created", { id: record.id, type, amount });
    // クライアントに 作成成功を返す
    res.status(201).json({ record });
    // DB操作中にエラーが起きた場合はcatch
  } catch (err) {
    logger.error("Failed to create record", { error: err });
    // クライアントへ「サーバー側で作成に失敗した」と伝える
    res.status(500).json({ error: "Failed to create record" });
  }
});

//----------------------------------------------------------------//
// PATCH /api/records/:id (指定した1件の記録を、必要な部分だけ更新するAPI) //
//----------------------------------------------------------------//
//----- UPDATE 「id123の行の amount を3000に変更してください」= update -----//
router.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const { type, amount, category, date, memo } = req.body;

  try {
    // レコードidの存在を確認
    const existingRecord = await prisma.record.findUnique({
      where: { id: Number(id) },
    });

    // 存在しなければ404
    if (!existingRecord) {
      return res.status(404).json({
        error: "Record not found",
      });
    }

    // 存在していれば更新
    const record = await prisma.record.update({
      where: { id: Number(id) }, //どのレコードを更新するか を指定
      data: {
        type,
        category,
        amount: amount !== undefined ? Number(amount) : undefined,
        date: date ? new Date(date) : undefined, // 値が入っている場合のみ更新nullなど除外
        memo,
      },
    });

    logger.info("Record updated", { id });

    res.status(200).json({ record });
  } catch (err) {
    logger.error("Failed to update record", { id, error: err }); // { id: 123, error: "DB接続失敗" }

    res.status(500).json({ error: "Failed to update record" });
  }
});

//--------------------------//
//  DELETE /api/records/:id //
//--------------------------//
//------ 「id123の行を削除してください」 = delete ------//
router.delete("/:id", async (req, res) => {
  const { id } = req.params;

  try {
    // レコードidの存在を確認
    const existingRecord = await prisma.record.findUnique({
      where: { id: Number(id) },
    });

    // 存在しなければ404
    if (!existingRecord) {
      return res.status(404).json({
        error: "Record not found",
      });
    }

    // 存在していれば削除
    await prisma.record.delete({ where: { id: Number(id) } });

    logger.info("Record Deleted", { id });

    res.status(204).send(); // 「削除成功したが返すデータはないよ」
  } catch (err) {
    logger.error("Failed to delete record", { id, error: err });
    res.status(500).json({ error: "Failed to delete record" });
  }
});
export default router;
