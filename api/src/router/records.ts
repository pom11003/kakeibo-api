// 「records に関する処理専門」
// GET /api/records
// POST /api/records
// PATCH /api/records/:id
// DELETE /api/records/:id

// import { Express } from "express";
import express, { Request, Response } from "express";
import { prisma } from "../prisma";
import { Record } from "../types/record";
import { records } from "../data/records";

import logger from '../context/logger';

// Express のルーターを作成
const router = express.Router();


////// POST /api/records (フロントから受け取ったJSONを、安全に Record にして保存し、作ったよと返すAPI) //////


///// GET /api/records(一覧取得) /////
///// READ「全件をください」= findmany /////
router.get("/", async (req, res) => {
    // Queryパラメータを取得
    try {

        // Prismaのwhereに直接渡す
        // await をつけることで 「DBから結果が返ってくるまで次の行に進まない」
        const records = await prisma.record.findMany();

        res.status(200).json({ records });

        // 500 サーバー側の予期せぬエラー
    } catch (err) {
        logger.error("Failed to fetch records", { error: err });
        res.status(500).json({ error: "Failed to fetch records" });
    }
});



///// GET /api/records/:id （IDを指定して、記録を1件だけ取得する）/////
///// READ 1件「idが123の行をください」 = findUnique /////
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
                error: "指定された記録が見つかりません",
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

///// POST /api/records 作成 /////
///// CREATE「新しいレコードのデータ」 = create(新しい行を作り返事を返す) /////
router.post("/", async (req, res) => {
    // クライアントから送られた JSON データを分解して、各データを取得
    const { type, category, amount, date, memo } = req.body;

    //   必須項目が揃っているかチェック
    if (!type || !category || !amount || !date) {
        logger.warn("Invalid request: missing required fields", { body: req.body });
        // 400 Bad Request をクライアントに返す
        return res.status(400).json({ error: "必須項目が不足しています" });
    }
    // DB操作の処理は 失敗する可能性があるため、サーバーのクラッシュを防ぐ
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




///// PATCH /api/records/:id (指定した1件の記録を、必要な部分だけ更新するAPI) /////
///// UPDATE 「id123の行の amount を3000に変更してください」= update /////
router.patch('/:id', (req, res) => {
    // URLの :id を取得
    const { id } = req.params;

    // 更新したい内容（Body）
    const { type, amount, category, date, memo } = req.body;

    // records の中から対象を探す
    const record = records.find(r => r.id === id);

    // ① 対象が見つからなかった場合（warn）
    if (!record) {
        logger.warn('Record not found for update', {
            id,
        });

        return res.status(404).json({
            error: {
                code: 'NOT_FOUND',
                message: '指定された記録が見つかりません',
            },
        });
    }

    // 更新前の状態（debug）
    const before = { ...record };


    // 来たものだけ上書きする
    if (type !== undefined) record.type = type;
    if (amount !== undefined) record.amount = amount;
    if (category !== undefined) record.category = category;
    if (date !== undefined) record.date = date;
    if (memo !== undefined) record.memo = memo;

    // ② 更新成功（info）
    logger.info('Record updated', {
        id,
        before,
        after: record,
    });

    // 更新完了
    return res.status(200).json({ record });
});


///// DELETE /api/records/:id /////
///// 「id123の行を削除してください」 = delete /////
router.delete('/:id', (req, res) => {
    const { id } = req.params;

    // 対象のインデックスを探す
    const index = records.findIndex(r => r.id === id);

    // ① 対象が見つからない場合（warn）
    if (index === -1) {
        logger.warn('Record not found for delete', {
            id,
        });

        return res.status(404).json({
            error: {
                code: 'NOT_FOUND',
                message: '指定された記録が見つかりません',
            },
        });
    }

    const deletedRecord = records[index];

    // 配列から削除
    records.splice(index, 1);

    // ② 記録の削除に成功（info）
    logger.info('Record deleted', {
        id: deletedRecord.id,
        type: deletedRecord.type,
        amount: deletedRecord.amount,
    });

    return res.status(204).send();
});

export default router;
