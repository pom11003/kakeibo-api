// 「records に関する処理専門」
// GET /api/records
// POST /api/records
// PATCH /api/records/:id
// DELETE /api/records/:id

// import { Express } from "express";
import express, { Request, Response } from "express";
import { Record } from "../types/record";
import { records } from "../data/records";

import logger from '../context/logger';


const router = express.Router();


////// POST /api/records (フロントから受け取ったJSONを、安全に Record にして保存し、作ったよと返すAPI) //////

// 「POSTで来た /api/records の処理は、この中身でやるよ」という宣言
router.post('/', (req, res) => {
    // フロント（Next.js）から送られた JSONデータ (Request Body)
    const { type, amount, category, date, memo } = req.body;

    // 必須項目を確認。必須項目エラー（warn）
    if (!type || !amount || !category || !date) {
        logger.warn('Invalid request: missing required fields', {
            body: req.body,
        });
        return res.status(400).json({
            error: {
                code: 'INVALID_REQUEST',
                message: '必須項目が不足しています',
            },
        });
    }

    // とりあえず 今の時間の数字を文字列にしたものをIDに
    const newRecord: Record = {
        id: String(Date.now()),
        type,
        amount,
        category,
        date,
        memo,
    };
    // とりあえず仮DBに入れる（画面更新で消える）
    records.push(newRecord);

    // ② 記録の作成に成功（info）
    logger.info('Record created', {
        id: newRecord.id,
        type: newRecord.type,
        amount: newRecord.amount,
    });

    return res.status(201).json({
        record: newRecord,
    });
});


///// GET /api/records(一覧取得) /////
router.get('/', (req, res) => {
    // Queryパラメータを取得
    const { date, category, type, memo } = req.query;

    // 文字列型に変換（req.queryはstring | undefined）
    const qDate = date as string | undefined;
    const qCategory = category as string | undefined;
    const qType = type as string | undefined;
    const qMemo = memo as string | undefined;

    // フィルタリング（undefinedの場合もあるから、if）
    let filtered = records;

    if (qDate) {
        filtered = filtered.filter(r => r.date === qDate);
    }
    if (qCategory) {
        filtered = filtered.filter(r => r.category === qCategory);
    }
    if (qType) {
        filtered = filtered.filter(r => r.type === qType);
    }
    if (qMemo) {
        filtered = filtered.filter(r => r.memo?.includes(qMemo));
    }

    // 結果の返却
    res.status(200).json({ records: filtered });
});

///// GET /api/records/:id （IDを指定して、記録を1件だけ取得する）/////
router.get('/:id', (req, res) => {
    // URLの :id を取得
    const { id } = req.params;

    // records から一致する1件を探す
    const record = records.find(r => r.id === id);

    // 見つからなければ 404
    if (!record) {
        return res.status(404).json({
            error: {
                code: 'NOT_FOUND',
                message: '指定された記録が見つかりません',
            },
        });
    }

    // 見つかったらそのまま返す
    return res.status(200).json({ record });
});



///// PATCH /api/records/:id (指定した1件の記録を、必要な部分だけ更新するAPI) /////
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
