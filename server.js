// ASO CASINO 競馬 観戦専用版サーバー
// public/ の中身(観戦画面)を配るだけ。ログイン・ランキング・対戦はなし
const express = require('express');
const path = require('path');

const PORT = process.env.PORT || 3000;
const app = express();
app.use(express.static(path.join(__dirname, 'public'), {
  setHeaders: (res, file) => { if (/\.(html|webmanifest)$/.test(file)) res.setHeader('Cache-Control', 'no-cache'); },
}));
app.listen(PORT, () => console.log(`ASO CASINO 競馬 http://localhost:${PORT}`));
