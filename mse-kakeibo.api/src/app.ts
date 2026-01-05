// 🏠 app.ts  → 入口・配線係
// ・サーバーを起動する
// ・JSON を受け取れるようにする
// ・「このURLはこのrouterに任せる」と振り分ける

import express from "express";
import cors from "cors";
import userRouter from "./router/user";
import recordsRouter from "./router/records";
import summaryRouter from "./router/summary";

// ロガー
import { requestLogger } from "./middleware/requestLogger";

const app = express();
const port = 4000;

app.use(
  cors({
    origin: ["http://localhost:3000", "http://0.0.0.0:3000"], // CORS 必要に応じて追加
    credentials: true, // Cookie使う場合
  }),
);
app.use(express.json());

// アクセスログを取る
app.use(requestLogger);

app.use("/user", userRouter);
app.use("/api/records", recordsRouter);
app.use("/api/summary", summaryRouter);
app.get("/", (req, res) => {
  res.send("mse 家計簿 API");
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
