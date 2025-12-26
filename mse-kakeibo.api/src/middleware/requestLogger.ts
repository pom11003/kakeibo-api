// middleware（Express の途中処理）
// API に来たすべてのリクエストを、通過点で覗いて記録する

// 「この関数には、リクエスト・レスポンス・次の処理が来るよ」
import { Request, Response, NextFunction } from 'express';
import logger from '../context/logger';


export const requestLogger = (
    // リクエストの情報全部が入る箱、レスポンスを作るための箱,「次の処理に進んでいいよ」と合図する関数
    req: Request,
    res: Response,
    next: NextFunction
) => {
    logger.info('Incoming request', {
        // GET や POST などの HTTPメソッドをログに残す
        method: req.method,
        // アクセスされたURLを記録
        path: req.originalUrl,
        // ?page=2 などの クエリパラメータをそのまま保存
        query: req.query,
        // リクエストの中身
        body: req.body,
    });

    // 「次に進んでいいよ」と Express に伝える。
    next();
};
