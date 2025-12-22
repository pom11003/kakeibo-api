// 🏠 app.ts  → 入口・配線係
// ・サーバーを起動する
// ・JSON を受け取れるようにする
// ・「このURLはこのrouterに任せる」と振り分ける

import express from 'express';

import userRouter from './router/user';
import recordsRouter from './router/records';
import summaryRouter from './router/summary';


const app = express();
const port = 4000;
app.use(express.json());


app.use('/user', userRouter);
app.use('/api/records', recordsRouter);
app.use('/api/summary', summaryRouter);

app.get('/', (req, res) => {
    res.send('mse 家計簿 API');
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
