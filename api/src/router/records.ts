// 「records に関する処理専門」
// GET /api/records
// POST /api/records
// PATCH /api/records/:id
// DELETE /api/records/:id

// import { Express } from "express";
import express, { Request, Response } from "express";
import { Record } from "../types/record";
import { records } from "../data/records";

const router = express.Router();


////// POST /api/records (フロントから受け取ったJSONを、安全に Record にして保存し、作ったよと返すAPI) //////

// 「POSTで来た /api/records の処理は、この中身でやるよ」という宣言
router.post('/', (req: Request, res: Response) => {
    // フロント（Next.js）から送られた JSONデータ (Request Body)
    const { type, amount, category, date, memo } = req.body;

    //   必須項目を確認
    if (!type || !amount || !category || !date) {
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

    return res.status(201).json({
        record: newRecord,
    });
});

export default router;
